import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  console.log('[AdminLayout] getServerSession result:', session ? {
    hasSession: true,
    userEmail: session.user?.email,
    userName: session.user?.name,
    userRole: (session.user as any)?.role,
  } : { hasSession: false });
  if (!session) {
    console.log('[AdminLayout] No session found → redirecting to /admin/login');
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <AdminSidebar />
      <main className="ml-64 min-h-screen bg-[#F8FAFC] p-8">
        {children}
      </main>
    </div>
  );
}
