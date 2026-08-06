import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { status, note } = await request.json();

    if (!status || !['approved', 'declined'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const upgradeRequest = await prisma.packageUpgradeRequest.findUnique({
      where: { id: params.id },
      include: { client: true },
    });

    if (!upgradeRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (status === 'approved') {
      const now = new Date();
      const packageEndDate = new Date(now);
      packageEndDate.setMonth(packageEndDate.getMonth() + 1); // 1 month billing cycle

      await prisma.client.update({
        where: { id: upgradeRequest.clientId },
        data: {
          packageId: upgradeRequest.requestedPackageId,
          packageStartDate: now,
          packageEndDate,
        },
      });
    }

    const updatedRequest = await prisma.packageUpgradeRequest.update({
      where: { id: params.id },
      data: {
        status,
        note,
      },
      include: {
        client: true,
        currentPackage: true,
        requestedPackage: true,
      },
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error('Update upgrade request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
