import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const inspectionRequestSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z
    .string()
    .max(20, 'Phone number too long (max 20 characters)')
    .regex(/^[0-9+\s]*$/, 'Only numbers, +, and spaces allowed')
    .refine(
      (value) => value === '' || value.replace(/\D/g, '').length >= 7,
      'Please enter a valid phone number'
    )
    .optional(),
  propertyAddress: z.string().min(5, 'Property address is required'),
  preferredDate: z
    .string()
    .optional()
    .refine((value) => !value || value >= new Date().toISOString().split('T')[0], 'Please choose today or a future date'),
  preferredTime: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, propertyAddress, preferredDate, preferredTime, notes } =
      inspectionRequestSchema.parse(body);

    const inspectionRequest = await prisma.inspectionRequest.create({
      data: {
        fullName: name,
        email,
        phone,
        propertyLocation: propertyAddress,
        preferredDate,
        preferredTime,
        notes,
      },
    });

    return NextResponse.json(inspectionRequest, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid form data', details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    console.error(error);
    return NextResponse.json({ error: 'Failed to create inspection request' }, { status: 500 });
  }
}
