'use client';

import { ChangeEvent, useCallback, ReactNode } from 'react';

export interface PhoneInputProps {
  value: string | undefined;
  onChange: (value: string) => void;
  onBlur?: () => void;
  id?: string;
  className?: string;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  leftIcon?: ReactNode;
}

export default function PhoneInput({
  value = '',
  onChange,
  onBlur,
  id = 'phone',
  className = '',
  placeholder = '+250 788 xxx xxx',
  label,
  error,
  disabled = false,
  leftIcon,
}: PhoneInputProps) {
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      let sanitized = e.target.value.replace(/[^0-9+\s]/g, '');
      if (sanitized.length > 20) {
        sanitized = sanitized.substring(0, 20);
      }
      onChange(sanitized);
    },
    [onChange]
  );

  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block font-semibold mb-2 text-text-primary"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          id={id}
          type="tel"
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          disabled={disabled}
          inputMode="tel"
          maxLength={20}
          placeholder={placeholder}
          className={`w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted min-h-[44px] ${
            leftIcon ? 'pl-12' : ''
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        />
      </div>
      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
}
