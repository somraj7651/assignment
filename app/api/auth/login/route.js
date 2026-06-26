import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signSession, buildSessionCookie } from '@/lib/auth';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Enter both email and password.' },
        { status: 400 }
      );
    }

    await dbConnect();

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || user.status !== 'active') {
      return NextResponse.json(
        { error: 'No active account matches those credentials.' },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      return NextResponse.json(
        { error: 'No active account matches those credentials.' },
        { status: 401 }
      );
    }

    const token = await signSession({
      sub: user._id.toString(),
      role: user.role,
      name: user.name,
    });

    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        registryId: user.registryId,
      },
    });

    const cookie = buildSessionCookie(token);
    res.cookies.set(cookie.name, cookie.value, cookie);

    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Something went wrong while signing in.' },
      { status: 500 }
    );
  }
}
