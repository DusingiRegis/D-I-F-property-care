import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

export async function POST(request: Request) {
  try {
    const { name, email, password, phone } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    // Check for existing email
    const existingEmail = await prisma.client.findUnique({
      where: { email },
    });

    if (existingEmail) {
      return NextResponse.json(
        { 
          errors: {
            email: "An account with this email already exists. Try logging in instead."
          } 
        },
        { status: 409 }
      );
    }

    // Check for existing phone if provided
    if (phone) {
      const existingPhone = await prisma.client.findUnique({
        where: { phone },
      });

      if (existingPhone) {
        return NextResponse.json(
          { 
            errors: {
              phone: "An account with this phone number already exists. Try logging in instead."
            } 
          },
          { status: 409 }
        );
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const client = await prisma.client.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
      },
    });

    return NextResponse.json({
      id: client.id,
      name: client.name,
      email: client.email,
    });
  } catch (error) {
    console.error('Signup error:', error);

    // Handle Prisma unique constraint violation (P2002) in case of race conditions
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = (error.meta as any)?.target;
      if (target?.includes('email')) {
        return NextResponse.json(
          { 
            errors: {
              email: "An account with this email already exists. Try logging in instead."
            } 
          },
          { status: 409 }
        );
      } else if (target?.includes('phone')) {
        return NextResponse.json(
          { 
            errors: {
              phone: "An account with this phone number already exists. Try logging in instead."
            } 
          },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
