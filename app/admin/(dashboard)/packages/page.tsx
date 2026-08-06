import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default async function AdminPackages() {
  const packages = await prisma.package.findMany({ orderBy: { order: 'asc' } });

  return (
    <div>
      {/* Header Bar */}
      <div className="bg-sidebar text-white px-6 py-4 rounded-t-xl mb-0">
        <h1 className="text-xl font-bold">Packages</h1>
      </div>

      {/* Action Bar */}
      <div className="bg-white px-6 py-4 border border-border-card border-t-0 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-3">
          <Link
            href="/admin/packages/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent-terracotta text-white rounded-lg hover:bg-accent-terracotta-hover transition"
          >
            <Plus className="w-4 h-4" />
            Add New
          </Link>
        </div>
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search packages..."
            className="w-full px-4 py-2 border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-border-card border-t-0 rounded-b-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Active</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {packages.map((pkg) => (
              <tr key={pkg.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-text-primary font-medium">{pkg.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-text-body">${pkg.price}/mo</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    pkg.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {pkg.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-text-body">{pkg.order}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                  <Link
                    href={`/admin/packages/${pkg.id}/edit`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-accent-terracotta border border-accent-terracotta rounded hover:bg-accent-terracotta/10 transition"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Link>
                  <button className="inline-flex items-center gap-1 px-3 py-1.5 text-red-600 border border-red-200 rounded hover:bg-red-50 transition">
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
