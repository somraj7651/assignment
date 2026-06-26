import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import { requireSession } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;

  await dbConnect();

  let query = {};
  if (session.role === 'teacher') query = { teacher: session.sub };
  if (session.role === 'student') query = { students: session.sub };

  const courses = await Course.find(query)
    .populate('teacher', 'name email registryId')
    .populate('students', 'name email registryId')
    .sort({ code: 1 })
    .lean();

  return NextResponse.json({ courses });
}

export async function POST(request) {
  const { error } = await requireSession(['admin']);
  if (error) return error;

  try {
    const body = await request.json();
    const { code, title, department, credits, semester, schedule, teacher, capacity } = body;

    if (!code || !title) {
      return NextResponse.json({ error: 'Course code and title are required.' }, { status: 400 });
    }

    await dbConnect();

    if (teacher) {
      const teacherDoc = await User.findOne({ _id: teacher, role: 'teacher' });
      if (!teacherDoc) {
        return NextResponse.json({ error: 'Selected teacher was not found.' }, { status: 400 });
      }
    }

    const course = await Course.create({
      code: code.toUpperCase().trim(),
      title,
      department,
      credits,
      semester,
      schedule,
      teacher: teacher || null,
      capacity,
    });

    if (teacher) {
      await User.findByIdAndUpdate(teacher, { $addToSet: { assignedCourses: course._id } });
    }

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    console.error('Create course error:', err);
    if (err.code === 11000) {
      return NextResponse.json({ error: 'A course with that code already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Something went wrong while creating the course.' }, { status: 500 });
  }
}
