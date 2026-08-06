'use client';

import React, { useState, useEffect, useRef, useCallback, KeyboardEvent, ChangeEvent } from 'react';
import { Loader2, ArrowLeft, RefreshCw, ShieldCheck, Mail } from 'lucide-react';

export interface OtpEntryScreenProps {
  userId: string;
  maskedEmail?: string;
  onBack: () => void;
  onSuccess: (data: { jwt: any; session: any; redirectTo: string }) => void;
  onError?: (message: string) => void;
}

// 6-digit OTP input with:
//   - Autofocus on first box
//   - Paste support (catches a full 6-digit paste and distributes)
//   - Backspace hops back on empty
//   - Resend button with visible countdown timer
//   - Clear error states for wrong / expired / lockout
export default function OtpEntryScreen({
  userId,
  maskedEmail,
  onBack,
  onSuccess,
}: OtpEntryScreenProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string>('');
  const [info, setInfo] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // Cooldown state (seconds remaining until resend allowed)
  const [cooldownSec, setCooldownSec] = useState<number>(60);

  // Per-ref attempts counter (for UX hint text — server still enforces 5)
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);

  // Lockout
  const [lockoutSec, setLockoutSec] = useState<number>(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // ---------- Cooldown timer tick ----------
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = window.setInterval(() => {
      setCooldownSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldownSec]);

  // ---------- Lockout tick ----------
  useEffect(() => {
    if (lockoutSec <= 0) return;
    const t = window.setInterval(() => {
      setLockoutSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [lockoutSec]);

  // ---------- Autofocus first empty on mount ----------
  useEffect(() => {
    const firstEmpty = digits.findIndex((d) => !d);
    const target = firstEmpty === -1 ? 0 : firstEmpty;
    inputRefs.current[target]?.focus();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Helpers ----------
  const setDigit = (index: number, value: string) => {
    setDigits((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const clearAllDigits = () => setDigits(['', '', '', '', '', '']);

  const handleDigitChange = (index: number, ev: ChangeEvent<HTMLInputElement>) => {
    const raw = ev.target.value;
    // Strip anything that isn't a digit
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      setDigit(index, '');
      return;
    }

    // Paste of multiple digits at once (e.g. user pastes "123456")
    if (digitsOnly.length >= 2) {
      const chars = digitsOnly.split('').slice(0, 6);
      setDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i++) next[i] = chars[i] ?? '';
        return next;
      });
      // Focus either the first empty OR last box
      const firstEmpty = chars.findIndex((c) => !c);
      const focusIdx = firstEmpty === -1 ? 5 : Math.min(index + chars.length - 1, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigit(index, digitsOnly);
    // Auto-advance to next box if we just filled this one
    if (digitsOnly && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Current box is empty → hop back and clear prior
        setDigit(index - 1, '');
        inputRefs.current[index - 1]?.focus();
        ev.preventDefault();
      }
    } else if (ev.key === 'ArrowLeft') {
      if (index > 0) inputRefs.current[index - 1]?.focus();
      ev.preventDefault();
    } else if (ev.key === 'ArrowRight') {
      if (index < 5) inputRefs.current[index + 1]?.focus();
      ev.preventDefault();
    } else if (ev.key === 'Enter') {
      const allFull = digits.every((d) => d);
      if (allFull && !isSubmitting) {
        ev.preventDefault();
        submitVerify();
      }
    }
  };

  // ---------- Submit verification ----------
  const submitVerify = useCallback(async () => {
    const otp = digits.join('');
    if (otp.length !== 6 || lockoutSec > 0) return;
    setError('');
    setInfo('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ userId, otp }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setInfo('Code verified — signing you in…');
        onSuccess({ jwt: data.jwt, session: data.session, redirectTo: data.redirectTo });
        return;
      }

      // 429 = Lockout
      if (res.status === 429) {
        const secs = data.lockoutRemainingSeconds ?? 60 * 15;
        setLockoutSec(secs);
        setError(
          data.error ??
            `Too many incorrect attempts. Try again in ${Math.ceil(secs / 60)} minute(s).`
        );
        clearAllDigits();
        return;
      }

      // 410 = Expired
      if (res.status === 410) {
        setError(data.error ?? 'Code expired. Please request a new one.');
        clearAllDigits();
        return;
      }

      // 404 = No active session (user never logged in, or already used)
      if (res.status === 404) {
        setError(data.error ?? 'No active session. Please go back and login again.');
        clearAllDigits();
        return;
      }

      // 400 / 401 — general mismatch
      if (typeof data.attemptsRemaining === 'number') {
        setAttemptsLeft(data.attemptsRemaining);
      }
      setError(data.error ?? 'Incorrect code. Please try again.');
      clearAllDigits();
      inputRefs.current[0]?.focus();
    } catch (e: any) {
      setError('Network error — please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [digits, lockoutSec, onSuccess, userId]);

  // Auto-submit when all 6 boxes get filled
  useEffect(() => {
    if (digits.every((d) => d) && !isSubmitting && lockoutSec === 0) {
      // Small delay so user can see the last digit render
      const t = window.setTimeout(() => submitVerify(), 120);
      return () => window.clearTimeout(t);
    }
  }, [digits, isSubmitting, lockoutSec, submitVerify]);

  // ---------- Resend ----------
  const handleResend = async () => {
    if (cooldownSec > 0 || isResending || lockoutSec > 0) return;
    setError('');
    setInfo('');
    setIsResending(true);
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        const secs = data.cooldownRemainingSeconds ?? 30;
        setCooldownSec(secs);
        setError(data.error ?? `Please wait ${secs}s before resending.`);
        return;
      }

      if (!res.ok) {
        setError(data.error ?? 'Could not resend — please try again in a moment.');
        return;
      }

      setInfo('A new verification code has been sent to your email.');
      setCooldownSec(data.cooldownSeconds ?? 60);
      clearAllDigits();
      inputRefs.current[0]?.focus();
    } catch {
      setError('Network error — please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#202939] p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#C85228] transition-colors mb-4"
          >
            <ArrowLeft size={16} /> Back to login
          </button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#1E293B] flex items-center gap-2">
                <ShieldCheck className="text-[#C85228]" size={24} />
                Two-Factor Verification
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Enter the 6-digit code we just sent to
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#1E293B] flex items-center gap-1">
                <Mail size={14} className="text-[#C85228]" />{' '}
                {maskedEmail ?? 'your registered email'}
              </p>
            </div>
          </div>
        </div>

        <div className="h-px bg-gray-200 mb-6" />

        {/* Info banner */}
        {info && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-4 text-sm text-center">
            {info}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm text-center">
            {error}
            {attemptsLeft !== null && !lockoutSec && (
              <span className="block mt-1 text-xs text-red-600/80">
                You have {attemptsLeft} attempt{attemptsLeft === 1 ? '' : 's'} left before lockout.
              </span>
            )}
            {lockoutSec > 0 && (
              <span className="block mt-1 text-xs text-red-600/80">
                Lockout remaining: {formatTime(lockoutSec)}
              </span>
            )}
          </div>
        )}

        {/* 6 digit inputs */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-6">
          {digits.map((d, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="\d*"
              aria-label={`Digit ${idx + 1}`}
              value={d}
              disabled={isSubmitting || lockoutSec > 0}
              onChange={(e) => handleDigitChange(idx, e)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className={`
                w-12 h-14 sm:w-14 sm:h-16 text-center font-mono text-2xl font-bold
                rounded-xl border-2 transition-all
                focus:outline-none focus:ring-2 focus:ring-[#C85228]/30
                ${d ? 'border-[#C85228] bg-[#FFF7F3] text-[#1E293B]' : 'border-gray-200 bg-gray-50 text-gray-700 focus:border-[#C85228]'}
                ${isSubmitting || lockoutSec > 0 ? 'opacity-60 cursor-not-allowed' : ''}
              `}
            />
          ))}
        </div>

        {/* Verify button */}
        <button
          type="button"
          onClick={submitVerify}
          disabled={
            isSubmitting ||
            !digits.every((d) => d) ||
            lockoutSec > 0
          }
          className="w-full bg-[#C85228] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#B0431F] transition-all shadow-[0_4px_14px_rgba(200,82,40,0.25)] hover:shadow-[0_6px_20px_rgba(200,82,40,0.35)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mb-4"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin h-5 w-5" />
              Verifying…
            </>
          ) : (
            'Verify Code'
          )}
        </button>

        {/* Resend + cooldown */}
        <div className="text-center">
          {cooldownSec > 0 ? (
            <p className="text-sm text-gray-500 inline-flex items-center gap-2">
              <RefreshCw size={14} className="animate-spin-slow" />
              Resend available in <span className="font-semibold text-[#C85228] tabular-nums">{formatTime(cooldownSec)}</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending || lockoutSec > 0}
              className="text-sm font-semibold text-[#C85228] hover:text-[#B0431F] transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isResending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Sending…
                </>
              ) : (
                <>
                  <RefreshCw size={14} /> Resend verification code
                </>
              )}
            </button>
          )}
          {lockoutSec > 0 && (
            <p className="mt-2 text-xs text-gray-400">
              Resend is disabled during lockout.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
