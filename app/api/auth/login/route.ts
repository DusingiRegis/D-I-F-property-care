import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { generateOtpRecord, saveNewOtpRecord, OTP_CONFIG } from '@/lib/otp';
import { sendOtpEmail } from '@/lib/email';

// POST /api/auth/login
// Validates email+password (for ADMIN role only).  On success:
//   - generates a 6-digit OTP
//   - stores a hash of it (with expiry + single-use flags)
//   - emails the plain OTP via Gmail SMTP
//   - responds with { requiresOtp: true, userId } — OTP never included.
//
// Security notes:
//   * Return identical "Invalid credentials" whether email OR password is wrong
//     to avoid account enumeration.
//   * We don't create OTPs for the `client` role here — this endpoint is
//     dedicated to ADMIN 2FA.  Regular clients use the legacy /login flow.

export async function POST(request: Request) {
  let email = '';
  try {
    const body = await request.json();
    email = (body.email ?? '').toString().trim().toLowerCase();
    const password = (body.password ?? '').toString();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    // ---------------------------------------------------------------
    // 1. Validate admin credentials
    // ---------------------------------------------------------------
    const admin = await prisma.admin.findUnique({ where: { email } });

    if (!admin) {
      // Generic error — don't leak whether the email exists
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const passwordOk = await bcrypt.compare(password, admin.password);
    if (!passwordOk) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    // ---------------------------------------------------------------
    // 2. Generate OTP (6-digit numeric, 10-min expiry)
    // ---------------------------------------------------------------
    const { plainOtp, hashedOtp, expiresAt } =
      await generateOtpRecord(OTP_CONFIG.OTP_EXPIRES_MINUTES);

    // ---------------------------------------------------------------
    // 3. Persist OTP (and invalidate any pre-existing unused OTPs)
    // ---------------------------------------------------------------
    await saveNewOtpRecord({
      userId: admin.id,
      userType: 'admin',
      hashedOtp,
      expiresAt,
      fromResend: false,
    });

    // ---------------------------------------------------------------
    // 4. Email the OTP (Nodemailer + Gmail SMTP / App Password)
    // ---------------------------------------------------------------
    try {
      await sendOtpEmail({
        toEmail: admin.email,
        userName: admin.name,
        otpCode: plainOtp,
        expiresMinutes: OTP_CONFIG.OTP_EXPIRES_MINUTES,
      });
    } catch (emailErr: any) {
      // If SMTP fails, do NOT leave the OTP sitting valid in DB — mark it used.
      await prisma.otpToken.updateMany({
        where: { userId: admin.id, userType: 'admin', used: false },
        data: { used: true },
      });

      console.error('[LOGIN] Email send failed:', emailErr?.message ?? emailErr);
      return NextResponse.json(
        { error: 'We could not send your verification email. Please check SMTP settings and try again.' },
        { status: 503 }
      );
    }

    // ---------------------------------------------------------------
    // 5. Respond WITHOUT the OTP — front-end will show OTP entry screen
    // ---------------------------------------------------------------
    return NextResponse.json({
      requiresOtp: true,
      userId: admin.id,
      // UX hint so frontend can show a "we sent a code to a***@b.com" message
      emailMasked: maskEmail(admin.email),
    });
  } catch (err: any) {
    // Last line of defense — never leak stack traces
    console.error('[LOGIN] Unhandled error:', err?.message ?? err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const shown = Math.min(2, local.length);
  return local.slice(0, shown) + '•••' + '@' + domain;
}
