import prisma from '@/lib/prisma';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export default async function AdminDashboard() {
  const [
    contactCount,
    activeTestimonials,
    activePackages,
    inspectionCount,
    activeClients,
    latestSubmissions
  ] = await Promise.all([
    prisma.contactSubmission.count({ where: { status: 'new' } }),
    prisma.testimonial.count({ where: { isFeatured: true } }),
    prisma.package.count({ where: { isActive: true } }),
    prisma.inspectionRequest.count({ where: { status: 'new' } }),
    prisma.client.count({ where: { status: 'active' } }),
    prisma.contactSubmission.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        propertyLocation: true,
        packageInterest: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  return (
    <AdminDashboardClient
      contactCount={contactCount}
      activeTestimonials={activeTestimonials}
      activePackages={activePackages}
      inspectionCount={inspectionCount}
      activeClients={activeClients}
      latestSubmissions={latestSubmissions}
    />
  );
}
