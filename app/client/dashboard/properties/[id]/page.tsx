'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, Image as ImageIcon } from 'lucide-react';

interface Property {
  id: string;
  address: string;
  propertyType: string | null;
  status: string;
  addedAt: string;
  updates: Array<{
    id: string;
    title: string;
    description: string | null;
    images: string[];
    reportDate: string;
    createdAt: string;
  }>;
}

export default function PropertyDetail() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && params.id) {
      fetchProperty();
    }
  }, [status, params.id]);

  const fetchProperty = async () => {
    try {
      const res = await fetch(`/api/client/properties/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setProperty(data);
      } else {
        router.push('/client/dashboard');
      }
    } catch (err) {
      console.error('Failed to fetch property:', err);
      router.push('/client/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C85228]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/client/dashboard"
            className="flex items-center gap-2 text-gray-600 hover:text-[#C85228] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Property Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-8">
          <h1 className="text-3xl font-bold text-[#1E293B] mb-2">{property?.address}</h1>
          <div className="flex items-center gap-4">
            {property?.propertyType && (
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                {property.propertyType}
              </span>
            )}
            <span className={`px-3 py-1 rounded-full text-sm ${
              property?.status === 'active' ? 'bg-green-100 text-green-700' :
              property?.status === 'under_review' ? 'bg-yellow-100 text-yellow-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {property?.status === 'under_review' ? 'Under Review' : property?.status ? property.status.charAt(0).toUpperCase() + property.status.slice(1) : ''}
            </span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Added {property?.addedAt && new Date(property.addedAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Updates Timeline */}
        <div>
          <h2 className="text-2xl font-bold text-[#1E293B] mb-6">Property Updates</h2>

          {property?.updates.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No updates yet</h3>
              <p className="text-gray-500">Check back later for updates on your property.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {property?.updates.map((update) => (
                <div key={update.id} className="bg-white rounded-2xl p-6 shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-[#1E293B]">{update.title}</h3>
                      <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(update.reportDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {update.description && (
                    <p className="text-gray-700 mb-4">{update.description}</p>
                  )}

                  {update.images.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {update.images.map((image, idx) => (
                        <div key={idx} className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
                          <img
                            src={image}
                            alt={`Update image ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
