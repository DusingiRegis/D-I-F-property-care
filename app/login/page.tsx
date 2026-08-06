'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import OtpEntryScreen from '@/components/auth/OtpEntryScreen';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAdmin = searchParams.get('admin') === 'true';

  // --- 2FA OTP state (ADMIN only) ---
  const [otpPending, setOtpPending] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [maskedEmail, setMaskedEmail] = useState<string>('');

  // Shared admin-login handler that triggers 2FA via custom endpoint
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.requiresOtp === true && data.userId) {
        setUserId(data.userId);
        setMaskedEmail(data.emailMasked ?? '');
        setOtpPending(true);
        return;
      }
      setError(data.error ?? 'Invalid email or password.');
    } catch {
      setError('Network error — please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSuccess = async (payload: {
    jwt: string;
    session: any;
    redirectTo: string;
  }) => {
    try {
      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload.session),
      });
    } catch {
      // ignore
    }
    router.push(payload.redirectTo ?? '/admin');
    router.refresh();
  };

  // Client login uses the original next-auth signIn (no 2FA required for clients yet)
  const handleClientLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      role: 'client',
      redirect: false,
    });

    setIsLoading(false);
    if (result?.error) {
      setError('Invalid email or password');
    } else {
      router.push('/client/dashboard');
    }
  };

  const handleSubmit = isAdmin ? handleAdminLogin : handleClientLogin;

  if (otpPending && isAdmin) {
    return (
      <OtpEntryScreen
        userId={userId}
        maskedEmail={maskedEmail}
        onBack={() => {
          setOtpPending(false);
          setUserId('');
          setMaskedEmail('');
          setError('');
        }}
        onSuccess={handleOtpSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#202939] p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#1E293B]">
            {isAdmin ? 'Admin Login' : 'Client Login'}
          </h1>
          <Link href="/" className="text-sm text-gray-400 hover:text-[#C85228] transition-colors">
            ← Back
          </Link>
        </div>

        {isAdmin && (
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
              Admins use <strong>Two-Factor Authentication</strong>. After your password you'll receive a 6-digit OTP by email.
            </span>
          </div>
        )}

        <div className="h-px bg-gray-200 mb-8" />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-center text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-medium mb-2 text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C85228]/50 transition-all"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-2 text-gray-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C85228]/50 transition-all"
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-center">
            {!isAdmin && (
              <Link
                href="/signup"
                className="text-sm font-medium text-[#C85228] hover:text-[#B0431F] transition-colors"
              >
                Don't have an account? Sign Up
              </Link>
            )}
            {isAdmin ? (
              <Link
                href="/login"
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Login as Client
              </Link>
            ) : (
              <Link
                href="/login?admin=true"
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Login as Admin
              </Link>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#C85228] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#B0431F] transition-all shadow-[0_4px_14px_rgba(200,82,40,0.25)] hover:shadow-[0_6px_20px_rgba(200,82,40,0.35)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5" />
                {isAdmin ? 'Sending code…' : 'Logging In…'}
              </>
            ) : (
              isAdmin ? 'Continue' : 'Log In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#202939] p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full flex items-center justify-center">
            <Loader2 className="animate-spin h-8 w-8 text-[#C85228]" />
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
