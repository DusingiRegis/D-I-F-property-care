import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const testimonial = await prisma.testimonial.findUnique({ where: { id } });
      if (!testimonial) {
        return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
      }
      return NextResponse.json(testimonial);
    }

    const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(testimonials);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { clientName, country, propertyType, review, rating, isFeatured } = body;

    const newTestimonial = await prisma.testimonial.create({
      data: {
        clientName,
        country: country || null,
        propertyType: propertyType || null,
        review,
        rating,
        isFeatured
      }
    });

    return NextResponse.json(newTestimonial, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { id, clientName, country, propertyType, review, rating, isFeatured } = body;

    const updatedTestimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        clientName,
        country: country || null,
        propertyType: propertyType || null,
        review,
        rating,
        isFeatured
      }
    });

    return NextResponse.json(updatedTestimonial);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update testimonial' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    await prisma.testimonial.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Testimonial deleted' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to delete testimonial' }, { status: 500 });
  }
}