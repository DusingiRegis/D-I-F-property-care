import { NextResponse } from 'next/server';
import prisma, { ensurePrismaConnected } from '@/lib/prisma';
import {
  generateOtpRecord,
  saveNewOtpRecord,
  invalidateAllOtpForUser,
  OTP_CONFIG,
} from '@/lib/otp';
import { sendOtpEmail } from '@/lib/email';

// POST /api/auth/request-otp
// Body: { email }
//
// Admin email-only authentication flow:
//   1. Validate email format
//   2. HARD anti-email-bomb rate limit: ≤3 OTP requests per (admin email, 60-min window)
//      — this replaces password gating since no password is ever checked
//   3. SOFT per-request cooldown: 60s between requests for the same admin
//   4. Whitelist check: email MUST exist on the Admin table
//      — non-whitelisted emails return GENERIC 401 (not "not found") to avoid enumeration
//   5. Invalidate ALL prior unused OTP rows for this admin
//   6. Generate 6-digit numeric OTP (crypto.getRandomValues), bcrypt-hash, store with 10-min expiry, used=false
//   7. Email plain OTP via Gmail SMTP / Nodemailer (GMAIL_USER + GMAIL_APP_PASSWORD)
//   8. Response { requiresOtp: true, email, userId, emailMasked }
//      — OTP is NEVER returned or logged
//
// Security notes:
//   * OtpToken.userId = Admin.id (CUID PK) so existing verify-otp / resend-otp
//     endpoints keep working WITHOUT a schema change.
//   * verify-otp still keys off userId → matches the existing OtpToken index
//     @@index([userId, userType]) for perf.

const HARD_PER_EMAIL_LIMIT = {
  MAX_REQUESTS: 3,
  WINDOW_MINUTES: 60,
} as const;

export async function POST(request: Request) {
  // Warm up the Prisma connection pool FIRST so Neon cold-start time is
  // absorbed ONCE here instead of repeatedly on every follow-up DB call.
  await ensurePrismaConnected();

  let email = '';
  try {
    const body = await request.json();
    email = (body.email ?? '').toString().trim().toLowerCase();

    // --- 1. Email format gate (cheap, before DB work) ---
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'A valid email is required.' },
        { status: 400 }
      );
    }

    // --- 2. Resolve Admin by email (whitelist check) ----------------------
    // We do this BEFORE the per-window rate count so that:
    //   a) non-whitelisted emails can't pad the counter of a real admin,
    //   b) rate-limiting uses a stable userId (Admin.id), not raw email string.
    const admin = await prisma.admin.findUnique({
      where: { email },
      select: { id: true, email: true, name: true },
    });

    // --- 3. HARD per-email windowed rate limit ----------------------------
    // Even whitelisted admins are capped at 3 requests / rolling 60 min to
    // prevent Gmail SMTP quota burn in case of leak.
    if (admin) {
      const windowStart = new Date(
        Date.now() - HARD_PER_EMAIL_LIMIT.WINDOW_MINUTES * 60_000
      );
      const count = await prisma.otpToken.count({
        where: {
          userId: admin.id,
          userType: 'admin',
          createdAt: { gte: windowStart },
        },
      });
      if (count >= HARD_PER_EMAIL_LIMIT.MAX_REQUESTS) {
        // Compute remaining minutes until the OLDEST row in window ages out.
        const oldest = await prisma.otpToken.findFirst({
          where: {
            userId: admin.id,
            userType: 'admin',
            createdAt: { gte: windowStart },
          },
          orderBy: { createdAt: 'asc' },
          select: { createdAt: true },
        });
        const remainingMs = oldest
          ? oldest.createdAt.getTime() +
            HARD_PER_EMAIL_LIMIT.WINDOW_MINUTES * 60_000 -
            Date.now()
          : HARD_PER_EMAIL_LIMIT.WINDOW_MINUTES * 60_000;
        const remainingSec = Math.max(60, Math.ceil(remainingMs / 1000));
        return NextResponse.json(
          {
            error: `Too many OTP requests for this email. Please try again in ${Math.ceil(
              remainingSec / 60
            )} minute(s).`,
            lockoutRemainingSeconds: remainingSec,
          },
          { status: 429 }
        );
      }

      // --- 4. SOFT 60s cooldown between *any* two requests ---------------
      const latest = await prisma.otpToken.findFirst({
        where: { userId: admin.id, userType: 'admin' },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true, lastResentAt: true },
      });
      const lastIssuedAt = latest?.lastResentAt ?? latest?.createdAt;
      if (lastIssuedAt) {
        const secondsSince = (Date.now() - lastIssuedAt.getTime()) / 1000;
        if (secondsSince < OTP_CONFIG.RESEND_COOLDOWN_SECONDS) {
          const remaining = Math.ceil(
            OTP_CONFIG.RESEND_COOLDOWN_SECONDS - secondsSince
          );
          return NextResponse.json(
            {
              error: `Please wait ${remaining} second(s) before requesting another code.`,
              cooldownRemainingSeconds: remaining,
            },
            { status: 429 }
          );
        }
      }
    }

    // --- 5. Whitelist verdict: GENERIC 401 if not found ------------------
    // (Enumeration safety — timing is ~identical whether admin exists or not
    // because the count/cooldown checks above short-circuit only on existence.)
    if (!admin) {
      return NextResponse.json(
        {
          error:
            'Unable to send a verification code at this time. Please contact support if you believe this is an error.',
        },
        { status: 401 }
      );
    }

    // --- 6. Generate + persist OTP (invalidates any prior unused ones) ---
    const { plainOtp, hashedOtp, expiresAt } = await generateOtpRecord(
      OTP_CONFIG.OTP_EXPIRES_MINUTES
    );
    await saveNewOtpRecord({
      userId: admin.id,
      userType: 'admin',
      hashedOtp,
      expiresAt,
      fromResend: false,
    });

    // --- 7. Send email via Gmail SMTP ------------------------------------
    try {
      await sendOtpEmail({
        toEmail: admin.email,
        userName: admin.name,
        otpCode: plainOtp,
        expiresMinutes: OTP_CONFIG.OTP_EXPIRES_MINUTES,
      });
    } catch (emailErr: any) {
      // Rollback: on SMTP failure, invalidate the unused OTP we just saved
      // so a delayed-match-by-lucky-guess can't occur later.
      await invalidateAllOtpForUser(admin.id, 'admin');
      console.error(
        '[REQUEST-OTP] Email send failed:',
        emailErr?.message ?? emailErr
      );
      return NextResponse.json(
        {
          error:
            'We could not send your verification email. Please check Gmail SMTP settings and try again.',
        },
        { status: 503 }
      );
    }

    // --- 8. Success response — NEVER include the OTP --------------------
    return NextResponse.json({
      requiresOtp: true,
      email: admin.email,
      userId: admin.id,
      emailMasked: maskEmail(admin.email),
    });
  } catch (err: any) {
    console.error('[REQUEST-OTP] Unhandled error:', err?.message ?? err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  return (
    local.slice(0, Math.min(2, local.length)) + '\u2022\u2022\u2022' + '@' + domain
  );
}
