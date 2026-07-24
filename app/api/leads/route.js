import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Lead from '@/models/Lead';

// POST /api/leads - Create a new lead submission
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { name, email, budgetRange, message } = body;

    // Server-side validation
    const errors = {};

    if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      errors.name = 'Name must be between 2 and 100 characters';
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      errors.email = 'Please provide a valid email address';
    }

    const validBudgets = ['< $5k', '$5k - $10k', '$10k - $20k', '$20k+'];
    if (!budgetRange || !validBudgets.includes(budgetRange)) {
      errors.budgetRange = 'Please select a valid budget range';
    }

    if (!message || typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 2000) {
      errors.message = 'Message must be between 10 and 2000 characters';
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }

    // Save lead to database
    const newLead = await Lead.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      budgetRange,
      message: message.trim(),
      status: 'New',
    });

    return NextResponse.json({ success: true, data: newLead }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/leads:', error);
    
    // Mongoose validation error catch
    if (error.name === 'ValidationError') {
      const mongooseErrors = {};
      for (const field in error.errors) {
        mongooseErrors[field] = error.errors[field].message;
      }
      return NextResponse.json({ success: false, errors: mongooseErrors }, { status: 400 });
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// GET /api/leads - Fetch all leads, optionally filtered by search query 'q'
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';

    // Search query matches name or email (case insensitive regex)
    const searchFilter = query
      ? {
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } },
          ],
        }
      : {};

    const leads = await Lead.find(searchFilter).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, count: leads.length, data: leads }, { status: 200 });
  } catch (error) {
    console.error('Error in GET /api/leads:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}
