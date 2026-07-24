import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';

export async function POST() {
  try {
    await dbConnect();
    
    const count = await User.countDocuments();
    if (count > 0) {
      return NextResponse.json(
        { success: true, message: 'Admin user already exists' },
        { status: 200 }
      );
    }

    const admin = await User.create({
      name: 'LeadDesk Admin',
      email: 'admin@leaddesk.com',
      password: 'AdminPassword123!',
      role: 'admin',
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Default admin created successfully',
        data: { email: admin.email, name: admin.name },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in POST /api/auth/seed:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to seed admin user' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
