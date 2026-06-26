import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Course from '@/models/Course';
import User from '@/models/User';
import { requireSession } from '@/lib/apiAuth';

export async function PATCH(request, { params }) {
  const { error } = await requireSession(['admin']);
  if (error) return error;

  try {
    const body = await request.json();
    const { action, ...fields } = body;
    await dbConnect();

    const course = await Course.findById(params.id);
    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    if (action === 'enroll') {
      const { studentId } = body;
      if (course.students.length >= course.capacity) {
        return NextResponse.json({ error: 'This course is already at capacity.' }, { status: 400 });
      }
      course.students.addToSet(studentId);
      await course.save();
      await User.findByIdAndUpdate(studentId, { $addToSet: { enrolledCourses: course._id } });
    } else if (action === 'unenroll') {
      const { studentId } = body;
      course.students.pull(studentId);
      await course.save();
      await User.findByIdAndUpdate(studentId, { $pull: { enrolledCourses: course._id } });
    } else if (action === 'assignTeacher') {
      const { teacherId } = body;
      if (course.teacher) {
        await User.findByIdAndUpdate(course.teacher, { $pull: { assignedCourses: course._id } });
      }
      course.teacher = teacherId || null;
      await course.save();
      if (teacherId) {
        await User.findByIdAndUpdate(teacherId, { $addToSet: { assignedCourses: course._id } });
      }
    } else {
      Object.assign(course, fields);
      await course.save();
    }

    const updated = await Course.findById(params.id)
      .populate('teacher', 'name email registryId')
      .populate('students', 'name email registryId');

    return NextResponse.json({ course: updated });
  } catch (err) {
    console.error('Update course error:', err);
    return NextResponse.json({ error: 'Something went wrong while saving changes.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireSession(['admin']);
  if (error) return error;

  await dbConnect();
  const course = await Course.findByIdAndDelete(params.id);
  if (!course) {
    return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
  }

  await User.updateMany({ enrolledCourses: course._id }, { $pull: { enrolledCourses: course._id } });
  await User.updateMany({ assignedCourses: course._id }, { $pull: { assignedCourses: course._id } });

  return NextResponse.json({ ok: true });
}
