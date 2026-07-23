import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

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
