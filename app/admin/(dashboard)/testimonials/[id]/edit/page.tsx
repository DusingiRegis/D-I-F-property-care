'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Star, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EditTestimonialPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [clientName, setClientName] = useState('');
  const [country, setCountry] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(5);
  const [isFeatured, setIsFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    async function fetchTestimonial() {
      try {
        const res = await fetch(`/api/admin/testimonials?id=${params.id}`);
        if (res.ok) {
          const testimonial = await res.json();
          setClientName(testimonial.clientName);
          setCountry(testimonial.country || '');
          setPropertyType(testimonial.propertyType || '');
          setReview(testimonial.review);
          setRating(testimonial.rating);
          setIsFeatured(testimonial.isFeatured);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setFetching(false);
      }
    }

    fetchTestimonial();
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: params.id,
          clientName,
          country: country || null,
          propertyType: propertyType || null,
          review,
          rating,
          isFeatured
        })
      });

      if (res.ok) {
        router.push('/admin/testimonials');
        router.refresh();
      } else {
        alert('Failed to update testimonial');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to update testimonial');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link href="/admin/testimonials" className="inline-flex items-center gap-2 text-white mb-6 hover:text-gray-300">
        <ArrowLeft className="w-4 h-4" />
        Back to Testimonials
      </Link>

      <div className="bg-white rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Edit Testimonial</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Name</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Country (optional)</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Property Type (optional)</label>
            <input
              type="text"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Review</label>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              required
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isFeatured"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 text-accent-terracotta border-gray-300 rounded focus:ring-accent-terracotta/50"
            />
            <label htmlFor="isFeatured" className="text-sm font-medium text-gray-700">Featured</label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.push('/admin/testimonials')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-accent-terracotta text-white rounded-lg hover:bg-accent-terracotta-hover transition disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Testimonial'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}