import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Course from '@/models/Course';
import { requireSession } from '@/lib/apiAuth';

export async function GET(request, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;

  if (session.role !== 'admin' && session.sub !== params.id) {
    return NextResponse.json({ error: "You don't have permission to view that." }, { status: 403 });
  }

  await dbConnect();
  const user = await User.findById(params.id).select('-passwordHash').lean();

  if (!user) {
    return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PATCH(request, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;

  if (session.role !== 'admin' && session.sub !== params.id) {
    return NextResponse.json({ error: "You don't have permission to edit that." }, { status: 403 });
  }

  try {
    const body = await request.json();
    await dbConnect();

    const updates = { ...body };
    delete updates.email; // email stays stable as a login identifier
    delete updates.role; // role changes are deliberately not allowed via this endpoint

    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(updates.password, 10);
      delete updates.password;
    }

    // Non-admins can only touch a small set of self-service fields.
    if (session.role !== 'admin') {
      const allowed = ['phone', 'guardianName', 'passwordHash'];
      Object.keys(updates).forEach((key) => {
        if (!allowed.includes(key)) delete updates[key];
      });
    }

    const user = await User.findByIdAndUpdate(params.id, updates, {
      new: true,
    }).select('-passwordHash');

    if (!user) {
      return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (err) {
    console.error('Update user error:', err);
    return NextResponse.json(
      { error: 'Something went wrong while saving changes.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireSession(['admin']);
  if (error) return error;

  await dbConnect();

  const user = await User.findByIdAndDelete(params.id);
  if (!user) {
    return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
  }

  // Tidy up references in courses
  await Course.updateMany({ students: user._id }, { $pull: { students: user._id } });
  await Course.updateMany({ teacher: user._id }, { $set: { teacher: null } });

  return NextResponse.json({ ok: true });
}
