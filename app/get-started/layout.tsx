import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import OnboardingStepIndicator from '@/components/client/OnboardingStepIndicator';

async function getOnboardingStep() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email || (session.user as any).role !== 'client') {
    return 'register';
  }

  const client = await prisma.client.findUnique({
    where: { email: session.user.email },
  });

  if (!client) {
    return 'register';
  }

  if (client.status === 'active') {
    return 'dashboard';
  }

  if (!client.packageId) {
    return 'package';
  }

  return 'properties';
}

export default async function GetStartedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const step = await getOnboardingStep();

  if (step === 'dashboard') {
    redirect('/client/dashboard');
  }

  // Check current path and redirect if needed
  // We can't easily get pathname in server components, but we can use middleware or just rely on each page's own checks
  // For now, we'll just render the layout and let each page handle their own redirects
  // Alternatively, we can use usePathname in a client component, but server-side redirects are better

  return (
    <div className="min-h-screen bg-[#F5F3EF]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OnboardingStepIndicator />
        {children}
      </div>
    </div>
  );
}

