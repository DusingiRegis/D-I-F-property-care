'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const packageParam = searchParams.get('package');
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return;

    if (session?.user && (session.user as any).role === 'client') {
      const checkOnboarding = async () => {
        const res = await fetch('/api/client/dashboard');
        if (res.ok) {
          const data = await res.json();
          if (data.package) {
            router.push('/get-started/properties');
          } else {
            router.push('/get-started/package');
          }
        }
      };
      checkOnboarding();
    }
  }, [session, status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const errors: FieldErrors = {};
    if (!name) errors.name = 'Full name is required';
    if (!email) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    if (password && password.length < 6) errors.password = 'Password must be at least 6 characters';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);

    try {
      // First, create the client
      const signupRes = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone: phone || null,
          password,
        }),
      });

      if (!signupRes.ok) {
        const data = await signupRes.json();
        if (data.errors) {
          setFieldErrors(data.errors);
        } else {
          setFieldErrors({ general: data.error || 'Registration failed' });
        }
        return;
      }

      // Then, sign them in
      const signInRes = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (!signInRes?.ok) {
        setFieldErrors({ general: 'Login failed after registration' });
        return;
      }

      // Redirect to package step, passing package param if any
      const packageQuery = packageParam ? `?package=${packageParam}` : '';
      router.push(`/get-started/package${packageQuery}`);
    } catch (err) {
      console.error(err);
      setFieldErrors({ general: 'An unexpected error occurred' });
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white rounded-2xl shadow-md border border-border-card p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-text-primary">Create Your Account</h1>
        
        {fieldErrors.general && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
            {fieldErrors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setFieldErrors({ ...fieldErrors, name: undefined }); }}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:border-accent-terracotta bg-bg-sand/30 ${fieldErrors.name ? 'border-red-500 focus:ring-red-500/50' : 'border-border-card focus:ring-accent-terracotta/50'}`}
              placeholder="John Doe"
              required
            />
            {fieldErrors.name && (
              <p className="mt-2 text-sm text-red-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setFieldErrors({ ...fieldErrors, email: undefined }); }}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:border-accent-terracotta bg-bg-sand/30 ${fieldErrors.email ? 'border-red-500 focus:ring-red-500/50' : 'border-border-card focus:ring-accent-terracotta/50'}`}
              placeholder="you@example.com"
              required
            />
            {fieldErrors.email && (
              <div className="mt-2">
                <p className="text-sm text-red-600">{fieldErrors.email}</p>
                <Link href="/login" className="text-sm text-accent-terracotta hover:underline">
                  Already have an account? Log in
                </Link>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Phone (optional)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); setFieldErrors({ ...fieldErrors, phone: undefined }); }}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:border-accent-terracotta bg-bg-sand/30 ${fieldErrors.phone ? 'border-red-500 focus:ring-red-500/50' : 'border-border-card focus:ring-accent-terracotta/50'}`}
              placeholder="+250 788 123 456"
            />
            {fieldErrors.phone && (
              <div className="mt-2">
                <p className="text-sm text-red-600">{fieldErrors.phone}</p>
                <Link href="/login" className="text-sm text-accent-terracotta hover:underline">
                  Already have an account? Log in
                </Link>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setFieldErrors({ ...fieldErrors, password: undefined }); }}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:border-accent-terracotta bg-bg-sand/30 ${fieldErrors.password ? 'border-red-500 focus:ring-red-500/50' : 'border-border-card focus:ring-accent-terracotta/50'}`}
              placeholder="Create a password"
              required
              minLength={6}
            />
            {fieldErrors.password && (
              <p className="mt-2 text-sm text-red-600">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors({ ...fieldErrors, confirmPassword: undefined }); }}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:border-accent-terracotta bg-bg-sand/30 ${fieldErrors.confirmPassword ? 'border-red-500 focus:ring-red-500/50' : 'border-border-card focus:ring-accent-terracotta/50'}`}
              placeholder="Confirm your password"
              required
              minLength={6}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-2 text-sm text-red-600">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-full bg-accent-terracotta text-white font-bold transition-all duration-200 hover:bg-accent-terracotta-hover shadow-glow-terracotta-soft disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
