'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, MessageSquare, ClipboardList } from 'lucide-react';

interface InspectionRequest {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  propertyLocation: string;
  preferredDate: string | null;
  preferredTime: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
}

export default function AdminInspectionRequests() {
  const [requests, setRequests] = useState<InspectionRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      const res = await fetch('/api/admin/inspection-requests');
      const data = await res.json();
      setRequests(data);
      setLoading(false);
    };
    fetchRequests();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    await fetch('/api/admin/inspection-requests', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: newStatus }),
    });
    setRequests(requests.map(r => r.id === id ? { ...r, status: newStatus } : r));
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-accent-terracotta/10 text-accent-terracotta';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return <div className="text-slate-900">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-slate-100 px-6 py-4 rounded-xl">
        <div className="flex items-center gap-3">
          <ClipboardList className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">Inspection Requests</h1>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Full Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Property Location</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Preferred Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Submitted At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {requests.map((request) => (
                <tr key={request.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap text-slate-900 font-medium">{request.fullName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{request.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{request.phone || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {request.propertyLocation}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700 flex items-center gap-2">
                    {request.preferredDate && (
                      <>
                        <Calendar className="w-4 h-4" />
                        {request.preferredDate}
                      </>
                    )}
                    {request.preferredDate && request.preferredTime && (
                      <>
                        <Clock className="w-4 h-4 ml-2" />
                        {request.preferredTime}
                      </>
                    )}
                    {!request.preferredDate && !request.preferredTime && '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={request.status}
                      onChange={(e) => handleStatusChange(request.id, e.target.value)}
                      className="px-3 py-1 rounded-full text-xs font-semibold border-0 bg-slate-100 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C85228]"
                    >
                      <option value="new">New</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{formatDate(request.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
