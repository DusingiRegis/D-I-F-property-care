import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Plus, Edit, Trash2, Star } from 'lucide-react';

export default async function AdminTestimonials() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <div>
      {/* Header Bar */}
      <div className="bg-sidebar text-white px-6 py-4 rounded-t-xl mb-0">
        <h1 className="text-xl font-bold">Testimonials</h1>
      </div>

      {/* Action Bar */}
      <div className="bg-white px-6 py-4 border border-border-card border-t-0 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-3">
          <Link
            href="/admin/testimonials/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent-terracotta text-white rounded-lg hover:bg-accent-terracotta-hover transition"
          >
            <Plus className="w-4 h-4" />
            Add New
          </Link>
        </div>
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search testimonials..."
            className="w-full px-4 py-2 border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-border-card border-t-0 rounded-b-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Featured</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {testimonials.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-text-primary font-medium">{t.clientName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-text-body">{t.country}</td>
                <td className="px-6 py-4 whitespace-nowrap flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < t.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    t.isFeatured
                      ? 'bg-accent-terracotta/10 text-accent-terracotta'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {t.isFeatured ? 'Featured' : 'Not Featured'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                  <Link
                    href={`/admin/testimonials/${t.id}/edit`}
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
