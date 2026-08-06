'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Plus, CheckCircle2 } from 'lucide-react';

type Property = {
  id: string;
  address: string;
  propertyType: string | null;
};

export default function AddPropertiesPage() {
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    const checkAuth = async () => {
      if (status === 'loading') return;

      if (!session?.user || (session.user as any).role !== 'client') {
        router.push('/get-started/register');
        return;
      }

      // Check if package is selected
      const res = await fetch('/api/client/dashboard');
      if (res.ok) {
        const data = await res.json();
        if (!data.package) {
          router.push('/get-started/package');
          return;
        }
      }

      // Fetch properties
      const propertiesRes = await fetch('/api/client/properties');
      if (propertiesRes.ok) {
        const data = await propertiesRes.json();
        setProperties(data);
      }
    };

    checkAuth();
  }, [session, status, router]);

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/client/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, propertyType: propertyType || null }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to add property');
        return;
      }

      const newProperty = await res.json();
      setProperties([newProperty, ...properties]);
      setAddress('');
      setPropertyType('');
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (skip: boolean = false) => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/client/complete-onboarding', {
        method: 'POST',
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to complete onboarding');
        return;
      }

      router.push('/client/dashboard');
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
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-text-primary text-center">Add Your Properties</h1>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 max-w-lg mx-auto">
          {error}
        </div>
      )}
      <div className="max-w-lg mx-auto mb-8">
        <form onSubmit={handleAddProperty} className="bg-white rounded-2xl shadow-md border border-border-card p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Property Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border-card focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50 focus:border-accent-terracotta bg-bg-sand/30"
              placeholder="123 Main St, Kigali"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border-card focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50 focus:border-accent-terracotta bg-bg-sand/30"
            >
              <option value="">Select type (optional)</option>
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
              <option value="Commercial">Commercial</option>
              <option value="Land">Land</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading || !address}
            className="w-full py-4 rounded-full border-2 border-accent-terracotta text-accent-terracotta font-bold transition-all duration-200 hover:bg-accent-terracotta hover:text-white hover:border-accent-terracotta-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Property
          </button>
        </form>
      </div>
      {properties.length > 0 && (
        <div className="max-w-lg mx-auto mb-8">
          <h2 className="text-lg font-semibold mb-4 text-text-primary">Your Properties</h2>
          <div className="space-y-3">
            {properties.map((prop) => (
              <div
                key={prop.id}
                className="bg-white rounded-xl p-4 border border-border-card shadow-sm flex items-center gap-3"
              >
                <CheckCircle2 className="w-6 h-6 text-accent-terracotta flex-shrink-0" />
                <div>
                  <p className="font-medium text-text-primary">{prop.address}</p>
                  {prop.propertyType && (
                    <p className="text-sm text-text-muted">{prop.propertyType}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="max-w-lg mx-auto space-y-4">
        {properties.length > 0 && (
          <button
            onClick={() => handleComplete(false)}
            disabled={loading}
            className="w-full py-4 rounded-full bg-accent-terracotta text-white font-bold transition-all duration-200 hover:bg-accent-terracotta-hover shadow-glow-terracotta-soft disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Completing...' : 'Finish Setup'}
          </button>
        )}
        <button
          onClick={() => handleComplete(true)}
          disabled={loading}
          className="w-full py-4 rounded-full text-text-muted font-medium hover:text-text-primary transition-colors"
        >
          Skip for now, I'll add properties later
        </button>
      </div>
    </div>
  );
}
