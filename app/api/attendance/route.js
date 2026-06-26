import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Attendance from '@/models/Attendance';
import Course from '@/models/Course';
import { requireSession } from '@/lib/apiAuth';

export async function GET(request) {
  const { session, error } = await requireSession();
  if (error) return error;

  await dbConnect();

  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get('courseId');

  const query = {};
  if (courseId) query.course = courseId;

  if (session.role === 'teacher') {
    const myCourses = await Course.find({ teacher: session.sub }).select('_id');
    query.course = { $in: myCourses.map((c) => c._id) };
  }

  let records = await Attendance.find(query)
    .populate('course', 'code title')
    .populate('entries.student', 'name registryId')
    .sort({ date: -1 })
    .lean();

  if (session.role === 'student') {
    records = records
      .map((r) => {
        const mine = r.entries.find((e) => e.student?._id?.toString() === session.sub);
        if (!mine) return null;
        return {
          _id: r._id,
          course: r.course,
          date: r.date,
          present: mine.present,
        };
      })
      .filter(Boolean);
  }

  return NextResponse.json({ records });
}

export async function POST(request) {
  const { session, error } = await requireSession(['admin', 'teacher']);
  if (error) return error;

  try {
    const body = await request.json();
    const { courseId, date, entries } = body;

    if (!courseId || !date || !Array.isArray(entries)) {
      return NextResponse.json(
        { error: 'Course, date, and attendance entries are required.' },
        { status: 400 }
      );
    }

    await dbConnect();

    if (session.role === 'teacher') {
      const course = await Course.findById(courseId);
      if (!course || course.teacher?.toString() !== session.sub) {
        return NextResponse.json(
          { error: 'You can only mark attendance for your own courses.' },
          { status: 403 }
        );
      }
    }

    const day = new Date(date);
    day.setHours(0, 0, 0, 0);

    const record = await Attendance.findOneAndUpdate(
      { course: courseId, date: day },
      {
        course: courseId,
        date: day,
        markedBy: session.sub,
        entries: entries.map((e) => ({ student: e.studentId, present: !!e.present })),
      },
      { upsert: true, new: true }
    ).populate('entries.student', 'name registryId');

    return NextResponse.json({ record }, { status: 201 });
  } catch (err) {
    console.error('Mark attendance error:', err);
    return NextResponse.json(
      { error: 'Something went wrong while saving attendance.' },
      { status: 500 }
    );
  }
}
