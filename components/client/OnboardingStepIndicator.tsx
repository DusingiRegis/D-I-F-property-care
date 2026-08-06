'use client';

import { usePathname } from 'next/navigation';

const steps = [
  { path: '/get-started/register', label: 'Create Account' },
  { path: '/get-started/package', label: 'Choose Package' },
  { path: '/get-started/properties', label: 'Add Properties' },
];

export default function OnboardingStepIndicator() {
  const pathname = usePathname();
  const currentStepIndex = steps.findIndex(step => pathname === step.path);

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.path} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  index <= currentStepIndex
                    ? 'bg-[#C85228] text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {index + 1}
              </div>
              <span
                className={`mt-2 text-sm font-medium ${
                  index <= currentStepIndex ? 'text-[#1E293B]' : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-4 rounded-full ${
                  index < currentStepIndex ? 'bg-[#C85228]' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
