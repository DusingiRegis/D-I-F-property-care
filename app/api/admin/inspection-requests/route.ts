import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const inspectionRequests = await prisma.inspectionRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(inspectionRequests);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch inspection requests' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { id, status } = body;
    const updated = await prisma.inspectionRequest.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update inspection request' }, { status: 500 });
  }
}
