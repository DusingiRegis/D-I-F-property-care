import { NextResponse } from 'next/server';
import prisma, { ensurePrismaConnected } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { findActiveOtpRecord, invalidateAllOtpForUser, OTP_CONFIG } from '@/lib/otp';
import { getToken } from 'next-auth/jwt';
import { SignJWT } from 'jose';

// POST /api/auth/verify-otp
// Body: { userId, otp }
//
// Server-side enforcement (ALL of these must pass):
//   1. User has an unused, non-expired OtpToken row
//   2. User is not under a temporary lockout (too many bad tries)
//   3. Submitted 6-digit code matches the stored hash (bcrypt)
//   4. After a match, the row is atomically marked used (single-use)
//
// Rate limiting:
//   * Max 5 failed attempts per OTP row (configurable via OTP_CONFIG.MAX_VERIFY_ATTEMPTS)
//   * After 5 failures → lockedUntil = now + 15 min; all attempts return "locked" until expiry
//
// Returns a NextAuth-compatible session via a signed JWT so the admin can
// access /admin pages without reimplementing auth guards.

export async function POST(request: Request) {
  await ensurePrismaConnected();
  try {
    const body = await request.json();
    const userId = (body.userId ?? '').toString();
    const otp = (body.otp ?? '').toString().trim();

    if (!userId || !otp) {
      return NextResponse.json(
        { error: 'User ID and OTP are required.' },
        { status: 400 }
      );
    }

    // Reject obviously malformed input before touching the DB
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: 'Invalid verification code format.' },
        { status: 400 }
      );
    }

    // ---------------------------------------------------------------
    // 1. Load the latest active OTP row for this admin
    // ---------------------------------------------------------------
    const record = await findActiveOtpRecord(userId, 'admin');

    if (!record) {
      // Either no login was initiated, or the row was already marked used
      return NextResponse.json(
        { error: 'No active verification session. Please login again.' },
        { status: 404 }
      );
    }

    // ---------------------------------------------------------------
    // 2. Temporary lockout check
    // ---------------------------------------------------------------
    if (record.lockedUntil && record.lockedUntil.getTime() > Date.now()) {
      const remainingSec = Math.ceil(
        (record.lockedUntil.getTime() - Date.now()) / 1000
      );
      return NextResponse.json(
        {
          error: `Too many incorrect attempts. Please try again in ${Math.ceil(
            remainingSec / 60
          )} minute(s).`,
          lockoutRemainingSeconds: remainingSec,
        },
        { status: 429 }
      );
    }

    // ---------------------------------------------------------------
    // 3. Expiry check
    // ---------------------------------------------------------------
    if (record.expiresAt.getTime() < Date.now()) {
      // Silently mark this expired row as used so findActiveOtpRecord won't
      // keep returning it on subsequent retries.
      await prisma.otpToken.update({
        where: { id: record.id },
        data: { used: true },
      });
      return NextResponse.json(
        { error: 'Your verification code has expired. Please request a new one.' },
        { status: 410 }
      );
    }

    // ---------------------------------------------------------------
    // 4. OTP match check (constant-time-ish via bcrypt.compare)
    // ---------------------------------------------------------------
    const matches = await bcrypt.compare(otp, record.token);

    if (!matches) {
      const newAttempts = record.attempts + 1;
      const lockoutReached = newAttempts >= OTP_CONFIG.MAX_VERIFY_ATTEMPTS;
      const lockedUntil = lockoutReached
        ? new Date(Date.now() + OTP_CONFIG.LOCKOUT_MINUTES * 60_000)
        : record.lockedUntil;

      await prisma.otpToken.update({
        where: { id: record.id },
        data: { attempts: newAttempts, lockedUntil },
      });

      if (lockoutReached) {
        return NextResponse.json(
          {
            error: `Too many incorrect attempts. Please try again in ${OTP_CONFIG.LOCKOUT_MINUTES} minute(s).`,
            lockoutRemainingSeconds: OTP_CONFIG.LOCKOUT_MINUTES * 60,
          },
          { status: 429 }
        );
      }

      const remainingAttempts = OTP_CONFIG.MAX_VERIFY_ATTEMPTS - newAttempts;
      return NextResponse.json(
        {
          error: `Incorrect verification code. ${remainingAttempts} attempt(s) remaining.`,
          attemptsRemaining: remainingAttempts,
        },
        { status: 401 }
      );
    }

    // ---------------------------------------------------------------
    // 5. MATCH — mark the OTP used (single-use) + issue a NextAuth JWT
    // ---------------------------------------------------------------
    await prisma.otpToken.update({
      where: { id: record.id },
      data: { used: true },
    });

    // Fetch admin record so we can populate the session JWT
    const admin = await prisma.admin.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!admin) {
      return NextResponse.json(
        { error: 'Admin account no longer exists.' },
        { status: 404 }
      );
    }

    // Safety: make absolutely sure no other unused OTPs are lingering
    await invalidateAllOtpForUser(userId, 'admin');

    // ---------------------------------------------------------------
    // 6. Build a NextAuth-compatible session
    //    Rather than forcing another signIn() roundtrip, we mint the
    //    exact JWT shape next-auth expects so the /admin middleware
    //    and useSession() hooks work seamlessly.
    // ---------------------------------------------------------------
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) {
      throw new Error('NEXTAUTH_SECRET is not set in .env');
    }

    const encoder = new TextEncoder();
    const secretKey = encoder.encode(secret);

    const now = Math.floor(Date.now() / 1000);
    const maxAge = 30 * 24 * 60 * 60; // 30 days — matches NextAuth default
    const iat = now;
    const exp = now + maxAge;

    // Minimal JWT with NextAuth's standard claims + our role
    const jwt = await new SignJWT({
      name: admin.name,
      email: admin.email,
      sub: admin.id,
      role: 'admin',
      iat,
      exp,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(iat)
      .setExpirationTime(exp)
      .sign(secretKey);

    // Build the session object that next-auth expects on the cookie
    const sessionPayload = {
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'admin',
      },
      expires: new Date(Date.now() + maxAge * 1000).toISOString(),
    };

    // Return both the raw JWT (so client can call signIn callback-free if it
    // prefers) AND a ready-to-store session shape.
    const responsePayload = {
      success: true,
      jwt,
      session: sessionPayload,
      redirectTo: '/admin',
    };
    console.log('[VERIFY-OTP] ✅ Success! Returning payload:', {
      success: responsePayload.success,
      hasJwt: !!responsePayload.jwt,
      hasSession: !!responsePayload.session,
      redirectTo: responsePayload.redirectTo,
      sessionUser: responsePayload.session.user,
    });

    // ---------------------------------------------------------------
    // 7. Set the NextAuth session-token cookie directly on the
    //    response so that getServerSession() picks it up immediately
    //    after router.push — no extra signIn() roundtrip needed.
    // ---------------------------------------------------------------
    const response = NextResponse.json(responsePayload);
    const cookieName =
      process.env.NODE_ENV === 'production'
        ? '__Secure-next-auth.session-token'
        : 'next-auth.session-token';
    const expiresAt = new Date(Date.now() + maxAge * 1000);
    response.cookies.set(cookieName, jwt, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      expires: expiresAt,
    });
    // Also set the non-__Secure variant as a fallback for mixed setups
    // so both dev and prod environments work without extra tinkering.
    const fallbackName = 'next-auth.session-token';
    if (cookieName !== fallbackName) {
      response.cookies.set(fallbackName, jwt, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        expires: expiresAt,
      });
    }
    console.log('[VERIFY-OTP] 🍪 Cookie set on response:', {
      cookieName,
      jwtLength: jwt.length,
      expires: expiresAt.toISOString(),
      httpOnly: true,
      sameSite: 'lax',
    });
    return response;
  } catch (err: any) {
    console.error('[VERIFY-OTP] Unhandled error:', err?.message ?? err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
