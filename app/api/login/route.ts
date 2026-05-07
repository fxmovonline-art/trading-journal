import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const username = formData.get('username') as string;
        const password = formData.get('password') as string;

        const user = await prisma.user.findUnique({
            where: { username: username },
        });

        if (!user || user.password !== password) {
            // Agar login galat hai toh wapis login page par error ke sath bhej dein
            return NextResponse.redirect(new URL('/login?error=Invalid Credentials', request.url));
        }

        // AGAR LOGIN SAHI HAI:
        // Hum Dashboard par redirect karenge aur URL mein userId bhej denge (Temporary Hal)
        // Ya phir Cookies use karenge (Professional Hal)
        
        const dashboardUrl = new URL(`/dashboard/${username}`, request.url);
        
        // Browser ki asani ke liye hum cookie set kar dete hain taake ID save ho jaye
        const response = NextResponse.redirect(dashboardUrl, { status: 303 });
        response.cookies.set('userId', user.id.toString(), { path: '/' });
        
        return response;

    } catch (error) {
        console.error("Login Error:", error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}