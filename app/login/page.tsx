'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAdmin = searchParams.get('admin') === 'true';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      role: isAdmin ? 'admin' : 'client',
      redirect: false,
    });

    setIsLoading(false);
    if (result?.error) {
      setError('Invalid email or password');
    } else {
      if (isAdmin) {
        router.push('/admin');
      } else {
        router.push('/client/dashboard');
      }
    }
  };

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
        
        <div className="h-px bg-gray-200 mb-8" />
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-center">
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
              required
            />
          </div>
          
          <div>
            <label className="block font-medium mb-2 text-gray-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C85228]/50 transition-all"
                placeholder="••••••••"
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
              <Link href="/signup" className="text-sm font-medium text-[#C85228] hover:text-[#B0431F] transition-colors">
                Don't have an account? Sign Up
              </Link>
            )}
            {isAdmin ? (
              <Link href="/login" className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
                Login as Client
              </Link>
            ) : (
              <Link href="/login?admin=true" className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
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
                Logging In...
              </>
            ) : (
              'Log In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#202939] p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full flex items-center justify-center">
          <Loader2 className="animate-spin h-8 w-8 text-[#C85228]" />
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
