import prisma from '@/lib/prisma';

export default async function AdminDashboard() {
  const contactCount = await prisma.contactSubmission.count({ where: { status: 'new' } });
  const testimonialCount = await prisma.testimonial.count();
  const blogCount = await prisma.blogPost.count();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-2">New Contact Submissions</h3>
          <p className="text-4xl font-bold text-primary">{contactCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-2">Testimonials</h3>
          <p className="text-4xl font-bold text-primary">{testimonialCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-2">Blog Posts</h3>
          <p className="text-4xl font-bold text-primary">{blogCount}</p>
        </div>
      </div>
    </div>
  );
}
