'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Calendar, User } from 'lucide-react';

interface UpgradeRequest {
  id: string;
  client: { id: string; name: string; email: string };
  currentPackage: { id: string; name: string } | null;
  requestedPackage: { id: string; name: string; price: number };
  status: string;
  note: string | null;
  createdAt: string;
}

export default function AdminUpgradeRequests() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [requests, setRequests] = useState<UpgradeRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?admin=true');
    } else if (status === 'authenticated') {
      fetchRequests();
    }
  }, [status]);

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/admin/upgrade-requests');
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/upgrade-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      });
      if (res.ok) {
        fetchRequests();
      }
    } catch (err) {
      console.error('Failed to approve request:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/upgrade-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'declined' }),
      });
      if (res.ok) {
        fetchRequests();
      }
    } catch (err) {
      console.error('Failed to decline request:', err);
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading || status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C85228]" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1E293B]">Upgrade Requests</h1>
        <p className="text-gray-600 mt-1">Review and manage client package upgrade requests</p>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No upgrade requests</h3>
          <p className="text-gray-500">Check back later for new requests.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request.id} className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <h3 className="font-semibold text-[#1E293B]">{request.client.name}</h3>
                      <p className="text-sm text-gray-500">{request.client.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Current</p>
                      <p className="font-medium text-gray-700">
                        {request.currentPackage?.name || 'No Package'}
                      </p>
                    </div>
                    <div className="text-2xl text-[#C85228]">→</div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Requested</p>
                      <p className="font-bold text-[#1E293B]">
                        {request.requestedPackage.name} (${request.requestedPackage.price}/mo)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-4 text-sm text-gray-500">
                    <Calendar className="w-4 h-4" />
                    Requested {new Date(request.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3 ml-6">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    request.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    request.status === 'approved' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>

                  {request.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(request.id)}
                        disabled={processingId === request.id}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleDecline(request.id)}
                        disabled={processingId === request.id}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
