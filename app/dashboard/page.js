import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Course from '@/models/Course';
import Notice from '@/models/Notice';
import Attendance from '@/models/Attendance';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';

export default async function DashboardOverview() {
  const session = await getSessionFromCookies();
  await dbConnect();

  if (session.role === 'admin') {
    const [studentCount, teacherCount, courseCount, noticeCount] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      Course.countDocuments(),
      Notice.countDocuments(),
    ]);

    return (
      <div>
        <PageHeader
          eyebrow="Registrar"
          title="Campus overview"
          description="A snapshot of everyone and everything currently on the books."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Students enrolled" value={studentCount} />
          <StatCard label="Faculty on staff" value={teacherCount} />
          <StatCard label="Courses offered" value={courseCount} />
          <StatCard label="Notices posted" value={noticeCount} />
        </div>
      </div>
    );
  }

  if (session.role === 'teacher') {
    const courses = await Course.find({ teacher: session.sub }).lean();
    const totalStudents = courses.reduce((sum, c) => sum + (c.students?.length || 0), 0);

    return (
      <div>
        <PageHeader
          eyebrow="Faculty"
          title="Your teaching load"
          description="Courses assigned to you this term."
        />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Courses assigned" value={courses.length} />
          <StatCard label="Students taught" value={totalStudents} />
        </div>
      </div>
    );
  }

  // student
  const me = await User.findById(session.sub).populate('enrolledCourses', 'code title').lean();
  const attendanceRecords = await Attendance.find({ 'entries.student': session.sub }).lean();
  let present = 0;
  let total = 0;
  attendanceRecords.forEach((r) => {
    const entry = r.entries.find((e) => e.student.toString() === session.sub);
    if (entry) {
      total += 1;
      if (entry.present) present += 1;
    }
  });
  const attendancePct = total > 0 ? Math.round((present / total) * 100) : null;

  return (
    <div>
      <PageHeader
        eyebrow="Student"
        title={`Welcome back, ${me.name.split(' ')[0]}`}
        description="Your enrollment and attendance record at a glance."
      />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Courses enrolled" value={me.enrolledCourses?.length || 0} />
        <StatCard
          label="Attendance rate"
          value={attendancePct !== null ? `${attendancePct}%` : '—'}
          hint={total > 0 ? `${present} of ${total} sessions` : 'No sessions recorded yet'}
        />
      </div>
    </div>
  );
}
