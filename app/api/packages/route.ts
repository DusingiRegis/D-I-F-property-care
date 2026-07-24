import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const packages = await prisma.package.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(packages);
  } catch (error) {
    console.error('Packages error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
