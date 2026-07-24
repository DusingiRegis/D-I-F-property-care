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

    const { requestedPackageId } = await request.json();

    if (!requestedPackageId) {
      return NextResponse.json({ error: 'Requested package ID is required' }, { status: 400 });
    }

    const client = await prisma.client.findUnique({
      where: { email: session.user.email },
    });

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    const requestedPackage = await prisma.package.findUnique({
      where: { id: requestedPackageId },
    });

    if (!requestedPackage) {
      return NextResponse.json({ error: 'Package not found' }, { status: 404 });
    }

    const upgradeRequest = await prisma.packageUpgradeRequest.create({
      data: {
        clientId: client.id,
        currentPackageId: client.packageId,
        requestedPackageId,
        status: 'pending',
      },
    });

    return NextResponse.json(upgradeRequest);
  } catch (error) {
    console.error('Upgrade request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
