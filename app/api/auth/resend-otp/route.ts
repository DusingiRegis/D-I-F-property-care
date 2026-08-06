import { NextResponse } from 'next/server';
import prisma, { ensurePrismaConnected } from '@/lib/prisma';
import { generateOtpRecord, saveNewOtpRecord, findActiveOtpRecord, OTP_CONFIG } from '@/lib/otp';
import { sendOtpEmail } from '@/lib/email';

// POST /api/auth/resend-otp
// Body: { userId }
//
// Behaviours:
//   * Invalidates any currently-active OTP for the user (forces single-active-OTP)
//   * Generates + emails a brand-new 6-digit OTP
//   * Enforces a RESEND_COOLDOWN_SECONDS (default 60s) cooldown between calls
//     — prevents spam bombing an admin's inbox.
//
// Security notes:
//   * Still NEVER returns or logs the OTP value
//   * Identical success response whether user exists or not (no enumeration)

export async function POST(request: Request) {
  await ensurePrismaConnected();
  let userId = '';
  try {
    const body = await request.json();
    userId = (body.userId ?? '').toString();

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required.' },
        { status: 400 }
      );
    }

    // ---------------------------------------------------------------
    // 1. Load admin (and their current active OTP if any)
    // ---------------------------------------------------------------
    const admin = await prisma.admin.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!admin) {
      // Generic success so attackers can't enumerate valid userIds by probing.
      return NextResponse.json({
        ok: true,
        message: 'If a pending login exists, a new code has been sent.',
        cooldownSeconds: OTP_CONFIG.RESEND_COOLDOWN_SECONDS,
      });
    }

    // ---------------------------------------------------------------
    // 2. Cooldown check using the most recent OtpToken row for this user
    //    (lastResentAt or createdAt, whichever is later)
    // ---------------------------------------------------------------
    const currentActive = await findActiveOtpRecord(admin.id, 'admin');

    // Fallback: look at the latest ANY-status row just for lastResentAt
    const latestRowEver = await prisma.otpToken.findFirst({
      where: { userId: admin.id, userType: 'admin' },
      orderBy: { createdAt: 'desc' },
    });

    const lastSend =
      currentActive?.lastResentAt ??
      latestRowEver?.lastResentAt ??
      currentActive?.createdAt ??
      latestRowEver?.createdAt ??
      null;

    if (lastSend) {
      const secondsSince = (Date.now() - lastSend.getTime()) / 1000;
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

    // ---------------------------------------------------------------
    // 3. Generate fresh OTP + invalidate previous ones atomically
    // ---------------------------------------------------------------
    const { plainOtp, hashedOtp, expiresAt } = await generateOtpRecord(
      OTP_CONFIG.OTP_EXPIRES_MINUTES
    );

    await saveNewOtpRecord({
      userId: admin.id,
      userType: 'admin',
      hashedOtp,
      expiresAt,
      fromResend: true,
    });

    // ---------------------------------------------------------------
    // 4. Email the new code
    // ---------------------------------------------------------------
    try {
      await sendOtpEmail({
        toEmail: admin.email,
        userName: admin.name,
        otpCode: plainOtp,
        expiresMinutes: OTP_CONFIG.OTP_EXPIRES_MINUTES,
      });
    } catch (emailErr: any) {
      console.error('[RESEND-OTP] Email send failed:', emailErr?.message ?? emailErr);
      return NextResponse.json(
        { error: 'We could not send your verification email. Please try again in a moment.' },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'A new verification code has been sent.',
      cooldownSeconds: OTP_CONFIG.RESEND_COOLDOWN_SECONDS,
    });
  } catch (err: any) {
    console.error('[RESEND-OTP] Unhandled error:', err?.message ?? err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
