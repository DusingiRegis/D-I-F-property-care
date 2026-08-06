'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import OtpEntryScreen from '@/components/auth/OtpEntryScreen';

export default function AdminLoginPage() {
  const router = useRouter();

  // --- Step 1: Email only (no password, no eye toggle) ---
  const [email, setEmail] = useState('dusingregis2@gmail.com');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // --- Step 2: OTP state. We track BOTH admin email (for correlation display)
  //            AND admin id (because OtpToken rows are keyed by userId=Admin.id).
  //            request-otp returns both so verify-otp stays unchanged. ---
  const [otpPending, setOtpPending] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [maskedEmail, setMaskedEmail] = useState<string>('');

  // --------------------------
  // STEP 1 — Submit EMAIL ONLY → POST /api/auth/request-otp
  //          No password is touched, validated, or sent.
  // --------------------------
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.requiresOtp === true && data.email && data.userId) {
        setUserId(data.userId);
        setMaskedEmail(data.emailMasked ?? maskEmail(data.email));
        setOtpPending(true);
        return;
      }

      // 429 = rate limit (60s cooldown OR 3/hr hard cap)
      if (res.status === 429) {
        const secs =
          data.cooldownRemainingSeconds ??
          data.lockoutRemainingSeconds ??
          60;
        const mins = Math.ceil(secs / 60);
        setError(
          data.error ??
            `Too many requests. Please try again in ${mins} minute(s).`
        );
        return;
      }

      // Generic — don't reveal "this email is whitelisted or not"
      setError(
        data.error ??
          'Unable to send a verification code. Please try again or contact support.'
      );
    } catch (err) {
      setError('Network error — please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------
  // STEP 2 — OTP verified → persist NextAuth session → /admin
  // --------------------------
  const handleOtpSuccess = async (data: {
    jwt: string;
    session: any;
    redirectTo: string;
  }) => {
    console.log('[handleOtpSuccess] Called with data:', {
      hasJwt: !!data.jwt,
      hasSession: !!data.session,
      redirectTo: data.redirectTo,
      sessionData: data.session,
    });
    try {
      console.log('[handleOtpSuccess] About to POST to /api/auth/session');
      const sessionRes = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(data.session),
      });
      console.log('[handleOtpSuccess] /api/auth/session POST response status:', sessionRes.status, sessionRes.statusText);
      const sessionBody = await sessionRes.text().catch(() => '(unreadable)');
      console.log('[handleOtpSuccess] /api/auth/session response body:', sessionBody);
    } catch (e: any) {
      console.log('[handleOtpSuccess] /api/auth/session POST failed:', e?.message ?? e);
    }
    console.log('[handleOtpSuccess] About to call router.push → redirecting to:', data.redirectTo ?? '/admin');
    router.push(data.redirectTo ?? '/admin');
    console.log('[handleOtpSuccess] About to call router.refresh()');
    router.refresh();
  };

  // ------- Back to email entry -------
  const handleBackToEmail = () => {
    setOtpPending(false);
    setUserId('');
    setMaskedEmail('');
    setError('');
  };

  // ------- RENDER -------
  if (otpPending) {
    return (
      <OtpEntryScreen
        userId={userId}
        maskedEmail={maskedEmail}
        onBack={handleBackToEmail}
        onSuccess={handleOtpSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#202939] p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#1E293B]">Admin Login</h1>
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-[#C85228] transition-colors"
          >
            ← Back
          </Link>
        </div>

        {/* Updated banner per spec */}
        <div className="mb-5 text-xs bg-[#FFF7F3] text-[#7A3B1A] border border-[#F3D5C1] rounded-xl px-3 py-2 flex items-start gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#C85228]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>
            This portal requires{' '}
            <strong>Two-Factor Authentication</strong>. A 6-digit code will be
            emailed to you via Gmail SMTP.
          </span>
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-200 mb-8" />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-center text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-6">
          <div>
            <label className="block font-medium mb-2 text-gray-700">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C85228]/50 transition-all"
              placeholder="dusingregis2@gmail.com"
              autoComplete="email"
              required
            />
          </div>

          {/*
            PASSWORD FIELD + SHOW/HIDE EYE TOGGLE — REMOVED PER SPEC.
            Admin login is now email → OTP only.
          */}

          <button
            type="submit"
            disabled={isLoading || !email}
            className="w-full bg-[#C85228] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#B0431F] transition-all shadow-[0_4px_14px_rgba(200,82,40,0.25)] hover:shadow-[0_6px_20px_rgba(200,82,40,0.35)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5" />
                Sending code&hellip;
              </>
            ) : (
              'Send Verification Code'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  return (
    local.slice(0, Math.min(2, local.length)) +
    '\u2022\u2022\u2022' +
    '@' +
    domain
  );
}
