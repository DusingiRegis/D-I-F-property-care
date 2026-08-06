'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ShieldCheck, Loader2 } from 'lucide-react';

type Package = {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
};

function ChoosePackageContent() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const packageParam = searchParams.get('package');
  const { data: session, status } = useSession();

  useEffect(() => {
    const checkAuth = async () => {
      if (status === 'loading') return;

      if (!session?.user || (session.user as any).role !== 'client') {
        router.push('/get-started/register');
        return;
      }

      // Check if package already selected
      const res = await fetch('/api/client/dashboard');
      if (res.ok) {
        const data = await res.json();
        if (data.package) {
          router.push('/get-started/properties');
          return;
        }
      }

      // Fetch packages
      const packagesRes = await fetch('/api/packages');
      const data = await packagesRes.json();
      setPackages(data);

      // Pre-select package if passed via query param
      if (packageParam) {
        const pkg = data.find(
          (p: Package) => p.name.toLowerCase() === packageParam.toLowerCase()
        );
        if (pkg) {
          setSelectedPackageId(pkg.id);
        }
      }
    };

    checkAuth();
  }, [packageParam, session, status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackageId) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/client/choose-package', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId: selectedPackageId }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to select package');
        return;
      }

      router.push('/get-started/properties');
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="text-center py-12">Loading...</div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-text-primary text-center">Choose Your Package</h1>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 max-w-lg mx-auto">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-8">
          {packages.map((pkg, idx) => (
            <div
              key={pkg.id}
              className={`bg-white rounded-2xl p-6 sm:p-8 border-2 transition-all duration-200 cursor-pointer ${
                selectedPackageId === pkg.id
                  ? 'border-accent-terracotta shadow-lg'
                  : 'border-border-card hover:border-accent-terracotta/50'
              } ${idx === 1 ? 'scale-100 md:scale-105 relative' : ''}`}
              onClick={() => setSelectedPackageId(pkg.id)}
            >
              {idx === 1 && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-accent-terracotta text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-glow-terracotta-soft">
                  Most Popular
                </div>
              )}
              <div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2 text-text-primary">{pkg.name}</h3>
                <p className="text-text-muted mb-6 text-sm sm:text-base">{pkg.description}</p>
                <div className="mb-8">
                  <span className="text-4xl sm:text-5xl font-bold text-accent-terracotta">${pkg.price}</span>
                  <span className="text-text-muted text-sm sm:text-base">/month</span>
                </div>
                <ul className="space-y-4 mb-8">
                  {pkg.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-4">
                      <ShieldCheck className="w-6 h-6 text-accent-terracotta flex-shrink-0" strokeWidth={2} />
                      <span className="text-text-body text-sm sm:text-base">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-center">
                {selectedPackageId === pkg.id ? (
                  <div className="py-4 rounded-full bg-accent-terracotta text-white font-bold shadow-glow-terracotta-soft">
                    Selected
                  </div>
                ) : (
                  <div className="py-4 rounded-full border-2 border-accent-terracotta text-accent-terracotta font-bold">
                    Select
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="max-w-lg mx-auto">
          <button
            type="submit"
            disabled={!selectedPackageId || loading}
            className="w-full py-4 rounded-full bg-accent-terracotta text-white font-bold transition-all duration-200 hover:bg-accent-terracotta-hover shadow-glow-terracotta-soft disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Continuing...' : 'Continue'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ChoosePackagePage() {
  return (
    <Suspense fallback={
      <div className="text-center py-12">
        <Loader2 className="animate-spin h-8 w-8 mx-auto text-[#C85228]" />
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    }>
      <ChoosePackageContent />
    </Suspense>
  );
}
