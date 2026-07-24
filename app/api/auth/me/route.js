import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'leaddesk_super_secret_jwt_key_2026'
);

export async function GET(request) {
  try {
    const token = request.cookies.get('leaddesk_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, authenticated: false },
        { status: 401 }
      );
    }

    const { payload } = await jwtVerify(token, JWT_SECRET);

    return NextResponse.json(
      {
        success: true,
        authenticated: true,
        user: { name: payload.name, email: payload.email, role: payload.role },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, authenticated: false },
      { status: 401 }
    );
  }
}
