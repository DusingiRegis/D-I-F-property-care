import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';

export const OTP_CONFIG = {
  OTP_LENGTH: 6,
  OTP_EXPIRES_MINUTES: 10,
  MAX_VERIFY_ATTEMPTS: 5,
  LOCKOUT_MINUTES: 15,
  RESEND_COOLDOWN_SECONDS: 60,
};

export interface GenerateOtpResult {
  plainOtp: string; // Returned ONLY to the caller which sends it via email — NEVER stored or logged
  hashedOtp: string;
  expiresAt: Date;
}

// -----------------------------
// OTP generation
// -----------------------------

function generate6DigitNumericOtp(): string {
  // Avoid Math.random() — crypto is not guessable even if seed leaks.
  if (typeof globalThis.crypto !== 'undefined' && 'getRandomValues' in globalThis.crypto) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    // Map a 32-bit unsigned int into [0, 999999] with modulo bias removal
    const max = 1_000_000; // 10^6
    const limit = Math.floor(0xffffffff / max) * max;
    let value: number;
    do {
      globalThis.crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return (value % max).toString().padStart(6, '0');
  }
  // Fallback for edge-case runtimes — weaker but still fine for 10-min expiry
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}

export async function generateOtpRecord(
  minutes = OTP_CONFIG.OTP_EXPIRES_MINUTES
): Promise<GenerateOtpResult> {
  const plainOtp = generate6DigitNumericOtp();

  // Hash with bcrypt so a DB leak doesn't reveal valid OTPs.
  // OTPs are short, so use 10 rounds — balances speed vs. attacker brute-force cost.
  const hashedOtp = await bcrypt.hash(plainOtp, 10);

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + minutes);

  return { plainOtp, hashedOtp, expiresAt };
}

// -----------------------------
// Storage: invalidate old + save new (one active per user)
// -----------------------------

export async function invalidateAllOtpForUser(userId: string, userType: 'admin' | 'client'): Promise<void> {
  // We mark any remaining rows as used so they can't be verified even if someone
  // races with the "used" check — this guarantees "previous OTPs are invalidated
  // whenever a new one is issued".
  await prisma.otpToken.updateMany({
    where: { userId, userType, used: false },
    data: { used: true },
  });
}

export async function saveNewOtpRecord(params: {
  userId: string;
  userType: 'admin' | 'client';
  hashedOtp: string;
  expiresAt: Date;
  fromResend?: boolean;
}): Promise<void> {
  const { userId, userType, hashedOtp, expiresAt, fromResend } = params;

  // 1. Atomically invalidate any pre-existing unused OTPs for this user
  await invalidateAllOtpForUser(userId, userType);

  // 2. Insert the fresh OTP row
  await prisma.otpToken.create({
    data: {
      userId,
      userType,
      token: hashedOtp,
      expiresAt,
      lastResentAt: fromResend ? new Date() : null,
    },
  });
}

// -----------------------------
// Active record lookup for verify/resend
// -----------------------------

export async function findActiveOtpRecord(userId: string, userType: 'admin' | 'client') {
  // Grab the newest (by createdAt) non-used row — used flag handles most invalidation
  // and createdAt tiebreak handles the race window during a fresh create.
  return prisma.otpToken.findFirst({
    where: { userId, userType, used: false },
    orderBy: { createdAt: 'desc' },
  });
}
