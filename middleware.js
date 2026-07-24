import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'leaddesk_super_secret_jwt_key_2026'
);

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // 1. Allow public landing page, static assets, and admin login page
  if (pathname === '/admin/login') {
    // If user is already logged in, redirect them directly to /admin
    const token = request.cookies.get('leaddesk_token')?.value;
    if (token) {
      try {
        await jwtVerify(token, JWT_SECRET);
        return NextResponse.redirect(new URL('/admin', request.url));
      } catch (err) {
        // Token invalid, proceed to login page
      }
    }
    return NextResponse.next();
  }

  // 2. Allow public lead capture form submission (POST /api/leads)
  if (pathname === '/api/leads' && method === 'POST') {
    return NextResponse.next();
  }

  // 3. Verify JWT token for protected routes (/admin/*, GET /api/leads, PATCH /api/leads/*)
  const token = request.cookies.get('leaddesk_token')?.value;

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  try {
    await jwtVerify(token, JWT_SECRET);
    return NextResponse.next();
  } catch (error) {
    console.error('Middleware token verification failed:', error.message);
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid or expired session' },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
}

export const config = {
  matcher: ['/admin/:path*', '/api/leads/:path*'],
};
