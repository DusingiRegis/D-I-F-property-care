'use client';

import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Package, LogOut, Building, ArrowRight, X, CheckCircle } from 'lucide-react';

interface Property {
  id: string;
  address: string;
  propertyType: string | null;
  status: string;
  addedAt: string;
  updates: Array<{ id: string; title: string; reportDate: string }>;
}

interface ClientPackage {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
}

interface ClientData {
  id: string;
  name: string;
  package: ClientPackage | null;
  packageStartDate: string | null;
  packageEndDate: string | null;
  properties: Property[];
}

function getPackageStatus(packageEndDate: string | null) {
  if (!packageEndDate) return { label: 'No Package', color: 'bg-gray-100 text-gray-600', daysRemaining: null };
  
  const end = new Date(packageEndDate);
  const now = new Date();
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: 'Expired', color: 'bg-red-100 text-red-700', daysRemaining: diffDays };
  } else if (diffDays <= 7) {
    return { label: 'Renewing Soon', color: 'bg-orange-100 text-orange-700', daysRemaining: diffDays };
  } else {
    return { label: 'Active', color: 'bg-green-100 text-green-700', daysRemaining: diffDays };
  }
}

function getProgress(packageStartDate: string | null, packageEndDate: string | null) {
  if (!packageStartDate || !packageEndDate) return 0;
  
  const start = new Date(packageStartDate).getTime();
  const end = new Date(packageEndDate).getTime();
  const now = new Date().getTime();
  
  const total = end - start;
  const elapsed = now - start;
  
  return Math.max(0, Math.min(100, (elapsed / total) * 100));
}

export default function ClientDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user?.email) {
      fetchClientData();
    }
  }, [status, session]);

  const fetchClientData = async () => {
    try {
      const [clientRes, packagesRes] = await Promise.all([
        fetch('/api/client/dashboard'),
        fetch('/api/packages'),
      ]);
      
      if (clientRes.ok) {
        const data = await clientRes.json();
        setClientData(data);
      }
      
      if (packagesRes.ok) {
        const data = await packagesRes.json();
        setPackages(data);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgradeRequest = async (requestedPackageId: string) => {
    try {
      const res = await fetch('/api/client/upgrade-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestedPackageId }),
      });
      
      if (res.ok) {
        setUpgradeSuccess(true);
        setTimeout(() => {
          setShowUpgradeModal(false);
          setUpgradeSuccess(false);
        }, 2000);
      }
    } catch (err) {
      console.error('Failed to send upgrade request:', err);
    }
  };

  if (isLoading || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C85228]" />
      </div>
    );
  }

  const packageStatus = clientData ? getPackageStatus(clientData.packageEndDate) : null;
  const progress = clientData ? getProgress(clientData.packageStartDate, clientData.packageEndDate) : 0;
  const currentPackageId = clientData?.package?.id;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#C85228] rounded-xl flex items-center justify-center">
                <Building className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#1E293B]">Client Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, {clientData?.name}</p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-[#C85228] hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Properties Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1E293B] flex items-center gap-2">
                <Home className="w-7 h-7 text-[#C85228]" />
                My Properties
              </h2>
            </div>

            {clientData?.properties.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Home className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No properties registered yet</h3>
                <p className="text-gray-500">Contact us to add your first property to your account.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {clientData?.properties.map((property) => (
                  <Link
                    key={property.id}
                    href={`/client/dashboard/properties/${property.id}`}
                    className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow block"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-[#1E293B]">{property.address}</h3>
                        <div className="flex items-center gap-3 mt-2">
                          {property.propertyType && (
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                              {property.propertyType}
                            </span>
                          )}
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            property.status === 'active' ? 'bg-green-100 text-green-700' :
                            property.status === 'under_review' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {property.status === 'under_review' ? 'Under Review' : property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                          </span>
                        </div>
                        {property.updates.length > 0 && (
                          <div className="mt-3 text-sm text-gray-600">
                            Latest update: {property.updates[0].title} • {new Date(property.updates[0].reportDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      <ArrowRight className="w-6 h-6 text-gray-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Package Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#1E293B] flex items-center gap-2">
              <Package className="w-7 h-7 text-[#C85228]" />
              My Package
            </h2>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              {clientData?.package ? (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-[#1E293B]">{clientData.package.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${packageStatus?.color}`}>
                      {packageStatus?.label}
                    </span>
                  </div>

                  <p className="text-3xl font-bold text-[#C85228] mb-2">
                    ${clientData.package.price}<span className="text-base font-normal text-gray-500">/mo</span>
                  </p>

                  <p className="text-gray-600 mb-6">{clientData.package.description}</p>

                  {/* Progress Bar */}
                  {packageStatus && packageStatus.daysRemaining !== null && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">
                          {packageStatus.daysRemaining > 0 
                            ? `${packageStatus.daysRemaining} days remaining` 
                            : 'Package expired'}
                        </span>
                        <span className="text-gray-500">{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-[#C85228] h-2 rounded-full transition-all duration-300"
                          style={{ width: `${100 - progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="border-t border-gray-100 pt-4 mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Features:</h4>
                    <ul className="space-y-2">
                      {clientData.package.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => setShowUpgradeModal(true)}
                    className="w-full bg-[#C85228] text-white py-3 rounded-xl font-semibold hover:bg-[#B0431F] transition-colors"
                  >
                    Upgrade Package
                  </button>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Package</h3>
                  <p className="text-gray-500 mb-6">Contact us to select a package for your property management.</p>
                  <button
                    onClick={() => setShowUpgradeModal(true)}
                    className="w-full bg-[#C85228] text-white py-3 rounded-xl font-semibold hover:bg-[#B0431F] transition-colors"
                  >
                    View Packages
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-2xl font-bold text-[#1E293B]">
                {clientData?.package ? 'Upgrade Your Package' : 'Choose a Package'}
              </h2>
              <button
                onClick={() => { setShowUpgradeModal(false); setUpgradeSuccess(false); }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {upgradeSuccess ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h3>
                <p className="text-gray-600">Our team will contact you to confirm and arrange the new package.</p>
              </div>
            ) : (
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                {packages
                  .filter(pkg => pkg.id !== currentPackageId)
                  .map((pkg) => (
                    <div key={pkg.id} className="border border-gray-200 rounded-2xl p-6 hover:border-[#C85228] transition-colors">
                      <h3 className="text-lg font-bold text-[#1E293B] mb-2">{pkg.name}</h3>
                      <p className="text-2xl font-bold text-[#C85228] mb-4">
                        ${pkg.price}<span className="text-sm font-normal text-gray-500">/mo</span>
                      </p>
                      <p className="text-gray-600 mb-4 text-sm">{pkg.description}</p>
                      <ul className="space-y-2 mb-6">
                        {pkg.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <button
                        onClick={() => handleUpgradeRequest(pkg.id)}
                        className="w-full bg-[#C85228] text-white py-2 rounded-lg font-semibold hover:bg-[#B0431F] transition-colors"
                      >
                        Request This Package
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
