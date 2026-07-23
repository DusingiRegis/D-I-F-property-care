import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const contactSubmissionSchema = z.object({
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
  propertyLocation: z.string().optional(),
  packageInterest: z.string().optional(),
  message: z.string().min(10, 'Message is too short'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = contactSubmissionSchema.parse(body);
    const submission = await prisma.contactSubmission.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        propertyLocation: data.propertyLocation,
        packageInterest: data.packageInterest,
        message: data.message,
      },
    });
    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid form data', details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: 'Error creating submission' }, { status: 500 });
  }
}
