'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  ChevronRight
} from 'lucide-react';

// Helper to get initials
function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// Format date
function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// Status badge component
function StatusBadge({ status }: { status: string }) {
  let classes = '';
  let label = 'Closed';

  switch (status) {
    case 'new':
      classes = 'bg-orange-100 text-orange-700';
      label = 'Unread';
      break;
    case 'contacted':
      classes = 'bg-emerald-100 text-emerald-700';
      label = 'Contacted';
      break;
    case 'closed':
      classes = 'bg-slate-100 text-slate-600';
      label = 'Closed';
      break;
    default:
      classes = 'bg-slate-100 text-slate-600';
      label = status.charAt(0).toUpperCase() + status.slice(1);
  }
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${classes}`}>
      {label}
    </span>
  );
}

interface Submission {
  id: string;
  name: string;
  email: string;
  propertyLocation?: string | null;
  packageInterest?: string | null;
  status: string;
  createdAt: Date;
}

interface DashboardProps {
  contactCount: number;
  activeTestimonials: number;
  activePackages: number;
  inspectionCount: number;
  activeClients: number;
  latestSubmissions: Submission[];
  dbUnavailable?: boolean;
}

export default function AdminDashboardClient({
  contactCount,
  activeTestimonials,
  activePackages,
  inspectionCount,
  activeClients,
  latestSubmissions,
  dbUnavailable = false,
}: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [submissions, setSubmissions] = useState(latestSubmissions);
  const [selectedSubmissions, setSelectedSubmissions] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const stats = [
    {
      label: 'New Contact Submissions',
      count: contactCount,
      pillText: contactCount > 0 ? 'Requires Review' : 'All Clear',
      pillColor: contactCount > 0 ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
    },
    {
      label: 'Active Testimonials',
      count: activeTestimonials,
      pillText: 'Visible on Site',
      pillColor: 'bg-emerald-100 text-emerald-700'
    },
    {
      label: 'Available Packages',
      count: activePackages,
      pillText: 'Active Offers',
      pillColor: 'bg-emerald-100 text-emerald-700'
    },
    {
      label: 'New Inspection Requests',
      count: inspectionCount,
      pillText: inspectionCount > 0 ? 'Requires Review' : 'All Clear',
      pillColor: inspectionCount > 0 ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
    },
    {
      label: 'Active Clients',
      count: activeClients,
      pillText: 'Current Members',
      pillColor: 'bg-emerald-100 text-emerald-700'
    },
  ];

  const toggleSubmission = (id: string) => {
    setSelectedSubmissions(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const filteredSubmissions = submissions.filter((submission) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return [
      submission.name,
      submission.email,
      submission.id.slice(0, 8),
      submission.propertyLocation || '',
      submission.packageInterest || '',
      submission.status,
    ].some((value) => value.toLowerCase().includes(query));
  });

  const allVisibleSelected =
    filteredSubmissions.length > 0 &&
    filteredSubmissions.every((submission) => selectedSubmissions.includes(submission.id));

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedSubmissions((prev) =>
        prev.filter((id) => !filteredSubmissions.some((submission) => submission.id === id))
      );
      return;
    }

    setSelectedSubmissions((prev) => {
      const next = new Set(prev);
      filteredSubmissions.forEach((submission) => next.add(submission.id));
      return Array.from(next);
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this contact submission?');

    if (!confirmed) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/admin/contacts/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete submission');
      }

      setSubmissions((prev) => prev.filter((submission) => submission.id !== id));
      setSelectedSubmissions((prev) => prev.filter((submissionId) => submissionId !== id));
    } catch (error) {
      console.error(error);
      window.alert('Unable to delete this submission right now.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {dbUnavailable && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-start gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div>
            <p className="font-semibold">Database temporarily unavailable</p>
            <p className="text-amber-700/90 mt-0.5">
              The remote PostgreSQL server is warming up or unreachable right now. Stats shown are
              placeholder zeros — this page will auto-recover once the connection resumes. Try
              refreshing in 15–30 seconds.
            </p>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1 max-w-2xl">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-900 shadow-sm outline-none transition focus:border-[#C85228] focus:ring-2 focus:ring-[#C85228]/20"
          />
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-700 shadow-sm transition hover:bg-slate-100">
            <Filter className="h-5 w-5" />
            Filter
          </button>
          <Link href="/admin/packages/new" className="flex items-center gap-2 rounded-2xl bg-[#C85228] px-4 py-3 font-medium text-white shadow-sm transition hover:bg-[#B84722]">
            <Plus className="h-5 w-5" />
            Add New Entry
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <div key={index} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <p className="mb-2 text-sm font-medium text-slate-700">{stat.label}</p>
            <p className="mb-3 text-3xl font-extrabold text-slate-900">{stat.count}</p>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${stat.pillColor}`}>
              {stat.pillText}
            </span>
          </div>
        ))}
      </div>

      {/* Latest Contact Submissions Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">Latest Contact Submissions</h2>
          <Link href="/admin/contacts" className="flex items-center gap-1 font-medium text-[#C85228] hover:underline">
            View All
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Submitter</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Ref #</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Location</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Package Interest</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No submissions yet
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((submission) => (
                  <tr key={submission.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedSubmissions.includes(submission.id)}
                        onChange={() => toggleSubmission(submission.id)}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-[#C85228]">
                          {getInitials(submission.name)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{submission.name}</p>
                          <p className="text-xs text-slate-500">{submission.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      #{submission.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {formatDate(submission.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {submission.propertyLocation || '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {submission.packageInterest || 'Not specified'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={submission.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href="/admin/contacts"
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          aria-label={`Manage ${submission.name}`}
                          title="Manage submission"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(submission.id)}
                          disabled={deletingId === submission.id}
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-600 disabled:opacity-50"
                          aria-label={`Delete ${submission.name}`}
                          title="Delete submission"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
