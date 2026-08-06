import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.email || (session.user as any).role !== 'client') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await prisma.client.findUnique({
      where: { email: session.user.email },
    });

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    const { packageId } = await request.json();

    if (!packageId) {
      return NextResponse.json({ error: 'Package ID is required' }, { status: 400 });
    }

    const selectedPackage = await prisma.package.findUnique({
      where: { id: packageId },
    });

    if (!selectedPackage) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

    const packageStartDate = new Date();
    const packageEndDate = new Date();
    packageEndDate.setMonth(packageEndDate.getMonth() + 1);

    await prisma.client.update({
      where: { id: client.id },
      data: {
        packageId,
        packageStartDate,
        packageEndDate,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Choose package error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
