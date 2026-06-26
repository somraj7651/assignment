import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { requireSession } from '@/lib/apiAuth';

export async function GET(request) {
  const { session, error } = await requireSession(['admin', 'teacher']);
  if (error) return error;

  await dbConnect();

  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const search = searchParams.get('search');

  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { registryId: { $regex: search, $options: 'i' } },
    ];
  }

  // Teachers may only browse students (e.g. for attendance rosters), not staff records.
  if (session.role === 'teacher') {
    query.role = 'student';
  }

  const users = await User.find(query)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ users });
}

export async function POST(request) {
  const { error } = await requireSession(['admin']);
  if (error) return error;

  try {
    const body = await request.json();
    const {
      name,
      email,
      password,
      role,
      registryId,
      phone,
      department,
      yearOfStudy,
      guardianName,
      designation,
    } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: 'Name, email, password, and role are required.' },
        { status: 400 }
      );
    }

    await dbConnect();

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with that email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      registryId: registryId || undefined,
      phone,
      department,
      yearOfStudy: role === 'student' ? yearOfStudy : undefined,
      guardianName: role === 'student' ? guardianName : undefined,
      designation: role === 'teacher' ? designation : undefined,
    });

    const { passwordHash: _omit, ...safeUser } = user.toObject();

    return NextResponse.json({ user: safeUser }, { status: 201 });
  } catch (err) {
    console.error('Create user error:', err);
    if (err.code === 11000) {
      return NextResponse.json(
        { error: 'That email or registry ID is already in use.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Something went wrong while creating the record.' },
      { status: 500 }
    );
  }
}
