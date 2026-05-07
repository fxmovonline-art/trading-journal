import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
export async function POST(request: Request) {
    try {
    const formData = await request.formData();
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    if (!username || !password) {
        return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
    }
    await prisma.user.create({
        data: {
            username,
            password
        }
    });

    // Redirecting to root '/' because app/(dashboard)/page.tsx maps to '/'
    // If you want a /dashboard URL, move the page to app/(dashboard)/dashboard/page.tsx
    return NextResponse.redirect(new URL('/login', request.url), 303);
} catch (error: any) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return NextResponse.json({ message: 'Username already exists' }, { status: 400 });
    }
    console.error('Signup error:', error);
    return NextResponse.json({ message: 'An error occurred' }, { status: 500 });
}

}