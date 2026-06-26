'use client';

import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function AttendancePage() {
  const [me, setMe] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(todayStr());
  const [marks, setMarks] = useState({}); // studentId -> boolean
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    (async () => {
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      setMe(meData.user);

      const coursesRes = await fetch('/api/courses');
      const coursesData = await coursesRes.json();
      setCourses(coursesData.courses || []);
      if (coursesData.courses?.length) setSelectedCourse(coursesData.courses[0]._id);

      const recRes = await fetch('/api/attendance');
      const recData = await recRes.json();
      setRecords(recData.records || []);

      setLoading(false);
    })();
  }, []);

  const activeCourse = courses.find((c) => c._id === selectedCourse);

  useEffect(() => {
    if (!activeCourse) return;
    const next = {};
    activeCourse.students?.forEach((s) => {
      next[s._id] = true;
    });
    setMarks(next);
  }, [selectedCourse, activeCourse]);

  async function handleMarkAttendance(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const entries = (activeCourse.students || []).map((s) => ({
      studentId: s._id,
      present: !!marks[s._id],
    }));

    const res = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: selectedCourse, date, entries }),
    });

    if (res.ok) {
      setMessage('Attendance saved for ' + date + '.');
      const recRes = await fetch('/api/attendance');
      const recData = await recRes.json();
      setRecords(recData.records || []);
    } else {
      const data = await res.json();
      setMessage(data.error || 'Could not save attendance.');
    }
    setSaving(false);
  }

  if (loading) return <p className="text-slate text-sm">Loading…</p>;

  if (me?.role === 'student') {
    return (
      <div>
        <PageHeader
          eyebrow="Student"
          title="My attendance"
          description="Every session recorded against your enrollment."
        />
        <div className="bg-white border border-ink/10 rounded-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate border-b border-ink/10">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-slate">
                    No attendance has been recorded yet.
                  </td>
                </tr>
              )}
              {records.map((r) => (
                <tr key={r._id} className="ledger-row">
                  <td className="px-5 py-3 font-mono text-xs">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="px-5 py-3">{r.course?.code} — {r.course?.title}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${r.present ? 'bg-forest/10 text-forest' : 'bg-crimson/10 text-crimson'}`}>
                      {r.present ? 'Present' : 'Absent'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // teacher and admin
  return (
    <div>
      <PageHeader
        eyebrow={me?.role === 'admin' ? 'Registrar' : 'Faculty'}
        title="Attendance"
        description={
          me?.role === 'admin'
            ? 'Attendance is marked by faculty for their assigned courses.'
            : 'Mark today\u2019s attendance for a course you teach.'
        }
      />

      {me?.role === 'teacher' && (
        <div className="bg-white border border-ink/10 rounded-sm p-6 mb-8 max-w-2xl">
          {courses.length === 0 ? (
            <p className="text-sm text-slate">You have no assigned courses yet.</p>
          ) : (
            <form onSubmit={handleMarkAttendance} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Course</label>
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>{c.code} — {c.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="border border-ink/10 rounded-sm divide-y divide-ink/10 max-h-72 overflow-y-auto">
                {(activeCourse?.students || []).length === 0 && (
                  <p className="px-4 py-4 text-sm text-slate">No students enrolled in this course yet.</p>
                )}
                {(activeCourse?.students || []).map((s) => (
                  <label key={s._id} className="flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer">
                    <span>{s.name} <span className="text-slate font-mono text-xs ml-1">{s.registryId}</span></span>
                    <input
                      type="checkbox"
                      checked={!!marks[s._id]}
                      onChange={(e) => setMarks({ ...marks, [s._id]: e.target.checked })}
                      className="w-4 h-4"
                    />
                  </label>
                ))}
              </div>

              {message && <p className="text-sm text-forest">{message}</p>}

              <button
                type="submit"
                disabled={saving || !activeCourse?.students?.length}
                className="bg-ink text-parchment text-sm font-medium px-4 py-2 rounded-sm hover:bg-inkmuted transition-colors disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save attendance'}
              </button>
            </form>
          )}
        </div>
      )}

      <div className="bg-white border border-ink/10 rounded-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate border-b border-ink/10">
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Course</th>
              <th className="px-5 py-3 font-medium">Present</th>
              <th className="px-5 py-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-slate">No records yet.</td>
              </tr>
            )}
            {records.map((r) => (
              <tr key={r._id} className="ledger-row">
                <td className="px-5 py-3 font-mono text-xs">{new Date(r.date).toLocaleDateString()}</td>
                <td className="px-5 py-3">{r.course?.code} — {r.course?.title}</td>
                <td className="px-5 py-3 tabular">{r.entries?.filter((e) => e.present).length}</td>
                <td className="px-5 py-3 tabular">{r.entries?.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
