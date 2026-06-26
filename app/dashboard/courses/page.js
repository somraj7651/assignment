'use client';

import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';

const emptyForm = {
  code: '',
  title: '',
  department: '',
  credits: 3,
  semester: 1,
  schedule: '',
  capacity: 60,
};

export default function CoursesPage() {
  const [me, setMe] = useState(null);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [rosterModal, setRosterModal] = useState(null); // course being managed
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    setLoading(true);
    const meRes = await fetch('/api/auth/me');
    const meData = await meRes.json();
    setMe(meData.user);

    const coursesRes = await fetch('/api/courses');
    const coursesData = await coursesRes.json();
    setCourses(coursesData.courses || []);

    if (meData.user?.role === 'admin') {
      const tRes = await fetch('/api/users?role=teacher');
      const tData = await tRes.json();
      setTeachers(tData.users || []);

      const sRes = await fetch('/api/users?role=student');
      const sData = await sRes.json();
      setStudents(sData.users || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
    setModalOpen(true);
  }

  function openEdit(course) {
    setForm({
      code: course.code,
      title: course.title,
      department: course.department || '',
      credits: course.credits,
      semester: course.semester,
      schedule: course.schedule || '',
      capacity: course.capacity,
    });
    setEditingId(course._id);
    setError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const res = await fetch(editingId ? `/api/courses/${editingId}` : '/api/courses', {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not save this course.');
      setSaving(false);
      return;
    }

    setSaving(false);
    setModalOpen(false);
    loadAll();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this course? Enrollment and assignment records will be removed.')) return;
    await fetch(`/api/courses/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function assignTeacher(courseId, teacherId) {
    const res = await fetch(`/api/courses/${courseId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'assignTeacher', teacherId: teacherId || null }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses((prev) => prev.map((c) => (c._id === courseId ? data.course : c)));
    }
  }

  async function toggleEnroll(courseId, studentId, isEnrolled) {
    const res = await fetch(`/api/courses/${courseId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: isEnrolled ? 'unenroll' : 'enroll', studentId }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses((prev) => prev.map((c) => (c._id === courseId ? data.course : c)));
      setRosterModal(data.course);
    }
  }

  const isAdmin = me?.role === 'admin';

  return (
    <div>
      <PageHeader
        eyebrow={isAdmin ? 'Registrar' : me?.role === 'teacher' ? 'Faculty' : 'Student'}
        title={isAdmin ? 'Courses' : 'My courses'}
        description={isAdmin ? 'The full course catalogue for this term.' : 'Courses you are currently part of.'}
        action={
          isAdmin && (
            <button
              onClick={openCreate}
              className="bg-ink text-parchment text-sm font-medium px-4 py-2 rounded-sm hover:bg-inkmuted transition-colors"
            >
              Add course
            </button>
          )
        }
      />

      <div className="bg-white border border-ink/10 rounded-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate border-b border-ink/10">
              <th className="px-5 py-3 font-medium">Code</th>
              <th className="px-5 py-3 font-medium">Title</th>
              <th className="px-5 py-3 font-medium">Teacher</th>
              <th className="px-5 py-3 font-medium">Enrolled</th>
              <th className="px-5 py-3 font-medium">Schedule</th>
              {isAdmin && <th className="px-5 py-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={isAdmin ? 6 : 5} className="px-5 py-6 text-center text-slate">Loading…</td>
              </tr>
            )}
            {!loading && courses.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 6 : 5} className="px-5 py-8 text-center text-slate">
                  {isAdmin ? 'No courses yet. Add the first one to get started.' : 'No courses to show yet.'}
                </td>
              </tr>
            )}
            {courses.map((c) => (
              <tr key={c._id} className="ledger-row hover:bg-parchmentdark/40">
                <td className="px-5 py-3 font-mono text-xs">{c.code}</td>
                <td className="px-5 py-3 font-medium">{c.title}</td>
                <td className="px-5 py-3">
                  {isAdmin ? (
                    <select
                      value={c.teacher?._id || ''}
                      onChange={(e) => assignTeacher(c._id, e.target.value)}
                      className="bg-white border border-ink/15 rounded-sm px-2 py-1 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {teachers.map((t) => (
                        <option key={t._id} value={t._id}>{t.name}</option>
                      ))}
                    </select>
                  ) : (
                    c.teacher?.name || '—'
                  )}
                </td>
                <td className="px-5 py-3 tabular">{c.students?.length || 0} / {c.capacity}</td>
                <td className="px-5 py-3 text-slate">{c.schedule || '—'}</td>
                {isAdmin && (
                  <td className="px-5 py-3 text-right space-x-3">
                    <button onClick={() => setRosterModal(c)} className="text-forest hover:underline text-xs font-medium">
                      Roster
                    </button>
                    <button onClick={() => openEdit(c)} className="text-brass hover:underline text-xs font-medium">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(c._id)} className="text-crimson hover:underline text-xs font-medium">
                      Remove
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editingId ? 'Edit course' : 'Add course'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Course code" value={form.code} onChange={(v) => setForm({ ...form, code: v })} required />
          <Field label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
          <Field label="Department" value={form.department} onChange={(v) => setForm({ ...form, department: v })} />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Credits" type="number" value={form.credits} onChange={(v) => setForm({ ...form, credits: Number(v) })} />
            <Field label="Semester" type="number" value={form.semester} onChange={(v) => setForm({ ...form, semester: Number(v) })} />
          </div>
          <Field label="Schedule" value={form.schedule} onChange={(v) => setForm({ ...form, schedule: v })} placeholder="Mon/Wed 10:00–11:30" />
          <Field label="Capacity" type="number" value={form.capacity} onChange={(v) => setForm({ ...form, capacity: Number(v) })} />

          {error && <p className="text-sm text-crimson">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ink text-parchment font-medium text-sm py-2.5 rounded-sm hover:bg-inkmuted transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add course'}
          </button>
        </form>
      </Modal>

      <Modal
        open={!!rosterModal}
        title={rosterModal ? `Roster — ${rosterModal.code}` : ''}
        onClose={() => setRosterModal(null)}
      >
        {rosterModal && (
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {students.length === 0 && <p className="text-sm text-slate">No students on record yet.</p>}
            {students.map((s) => {
              const enrolled = rosterModal.students?.some((en) => en._id === s._id);
              return (
                <div key={s._id} className="flex items-center justify-between py-2 ledger-row">
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-slate font-mono">{s.registryId || s.email}</p>
                  </div>
                  <button
                    onClick={() => toggleEnroll(rosterModal._id, s._id, enrolled)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-sm border ${
                      enrolled
                        ? 'border-crimson/30 text-crimson hover:bg-crimson/5'
                        : 'border-forest/30 text-forest hover:bg-forest/5'
                    }`}
                  >
                    {enrolled ? 'Remove' : 'Enroll'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm focus:border-brass transition-colors"
      />
    </div>
  );
}
