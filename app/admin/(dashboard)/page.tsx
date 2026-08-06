import prisma, { ensurePrismaConnected } from '@/lib/prisma';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export default async function AdminDashboard() {
  // Neon serverless Postgres cold-starts can take 15–25s.  Force the Prisma
  // pool to pre-connect BEFORE issuing the 6 parallel dashboard queries so we
  // don't allocate 6 slots and blow through pool_timeout on each one.
  await ensurePrismaConnected();

  // Wrap the 6 parallel dashboard queries with a Promise.race + timeout so a
  // single hung query can't starve every other request in the server process.
  const DASHBOARD_TIMEOUT_MS = 25_000;
  let contactCount = 0;
  let activeTestimonials = 0;
  let activePackages = 0;
  let inspectionCount = 0;
  let activeClients = 0;
  let latestSubmissions: any[] = [];
  let dbUnavailable = false;
  try {
    const data = await Promise.race([
      Promise.all([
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
      ]),
      new Promise<never>((_r, reject) =>
        setTimeout(
          () => reject(new Error(`Dashboard queries timed out after ${DASHBOARD_TIMEOUT_MS}ms`)),
          DASHBOARD_TIMEOUT_MS
        )
      ),
    ]);
    [
      contactCount,
      activeTestimonials,
      activePackages,
      inspectionCount,
      activeClients,
      latestSubmissions,
    ] = data;
  } catch (err: any) {
    console.error('[ADMIN-DASH] DB query failed:', err?.message ?? err);
    dbUnavailable = true;
    // Don't throw — render the dashboard with zeros so the page stays usable.
  }

  return (
    <AdminDashboardClient
      contactCount={contactCount}
      activeTestimonials={activeTestimonials}
      activePackages={activePackages}
      inspectionCount={inspectionCount}
      activeClients={activeClients}
      latestSubmissions={latestSubmissions}
      dbUnavailable={dbUnavailable}
    />
  );
}
