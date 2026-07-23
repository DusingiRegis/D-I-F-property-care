import prisma from '@/lib/prisma';
import { Eye, Trash2, Mail, Phone, Calendar, Edit } from 'lucide-react';

export default async function AdminContacts() {
  const submissions = await prisma.contactSubmission.findMany({ orderBy: { createdAt: 'desc' } });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-orange-100 text-orange-700';
      case 'contacted':
        return 'bg-emerald-100 text-emerald-700';
      case 'closed':
        return 'bg-slate-100 text-slate-600';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-slate-100 px-6 py-4 rounded-xl">
        <h1 className="text-xl font-bold text-slate-900">Contact Submissions</h1>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Property Location</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Package Interest</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">Submitted Date</th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {submissions.map((sub) => (
                <tr key={sub.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap text-slate-900 font-medium">{sub.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {sub.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {sub.phone || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{sub.propertyLocation || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{sub.packageInterest || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(sub.status)}`}>
                      {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {formatDate(sub.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
                        <Eye className="w-4 h-4" />
                      </button>
                      <form action={`/api/admin/contacts/${sub.id}`} method="POST">
                        <input type="hidden" name="_method" value="DELETE" />
                        <button
                          type="submit"
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
