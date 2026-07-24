import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const NEXTAUTH_SECRET =
  process.env.NEXTAUTH_SECRET || 'leaddesk_super_secret_jwt_key_2026';

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // 1. Allow public landing page, NextAuth internal routes, and static files
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // 2. Allow login page (/admin/login)
  if (pathname === '/admin/login') {
    const token = await getToken({ req: request, secret: NEXTAUTH_SECRET });
    if (token) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  // 3. Allow public lead capture form submission (POST /api/leads)
  if (pathname === '/api/leads' && method === 'POST') {
    return NextResponse.next();
  }

  // 4. Verify NextAuth session token for protected routes
  const token = await getToken({ req: request, secret: NEXTAUTH_SECRET });

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: NextAuth session required' },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/leads/:path*'],
};
