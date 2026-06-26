'use client';

import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  registryId: '',
  department: '',
  yearOfStudy: '',
  guardianName: '',
  phone: '',
};

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams({ role: 'student' });
    if (search) params.set('search', search);
    const res = await fetch(`/api/users?${params.toString()}`);
    const data = await res.json();
    setStudents(data.users || []);
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
    setModalOpen(true);
  }

  function openEdit(student) {
    setForm({
      name: student.name,
      email: student.email,
      password: '',
      registryId: student.registryId || '',
      department: student.department || '',
      yearOfStudy: student.yearOfStudy || '',
      guardianName: student.guardianName || '',
      phone: student.phone || '',
    });
    setEditingId(student._id);
    setError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = { ...form, role: 'student' };
    if (editingId && !payload.password) delete payload.password;

    const res = await fetch(editingId ? `/api/users/${editingId}` : '/api/users', {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not save this record.');
      setSaving(false);
      return;
    }

    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Remove this student record? This cannot be undone.')) return;
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Registrar"
        title="Students"
        description="Every learner currently enrolled at the college."
        action={
          <button
            onClick={openCreate}
            className="bg-ink text-parchment text-sm font-medium px-4 py-2 rounded-sm hover:bg-inkmuted transition-colors"
          >
            Add student
          </button>
        }
      />

      <input
        type="text"
        placeholder="Search by name, email, or roll number…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm mb-6 focus:border-brass transition-colors"
      />

      <div className="bg-white border border-ink/10 rounded-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate border-b border-ink/10">
              <th className="px-5 py-3 font-medium">Roll no.</th>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Department</th>
              <th className="px-5 py-3 font-medium">Year</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-center text-slate">Loading…</td>
              </tr>
            )}
            {!loading && students.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate">
                  No students on record yet. Add the first one to get started.
                </td>
              </tr>
            )}
            {students.map((s) => (
              <tr key={s._id} className="ledger-row hover:bg-parchmentdark/40">
                <td className="px-5 py-3 font-mono text-xs">{s.registryId || '—'}</td>
                <td className="px-5 py-3 font-medium">{s.name}</td>
                <td className="px-5 py-3 text-slate">{s.email}</td>
                <td className="px-5 py-3">{s.department || '—'}</td>
                <td className="px-5 py-3 tabular">{s.yearOfStudy || '—'}</td>
                <td className="px-5 py-3 text-right space-x-3">
                  <button onClick={() => openEdit(s)} className="text-brass hover:underline text-xs font-medium">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(s._id)} className="text-crimson hover:underline text-xs font-medium">
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editingId ? 'Edit student' : 'Add student'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required disabled={!!editingId} />
          <Field
            label={editingId ? 'New password (leave blank to keep current)' : 'Password'}
            type="password"
            value={form.password}
            onChange={(v) => setForm({ ...form, password: v })}
            required={!editingId}
          />
          <Field label="Roll number" value={form.registryId} onChange={(v) => setForm({ ...form, registryId: v })} />
          <Field label="Department" value={form.department} onChange={(v) => setForm({ ...form, department: v })} />
          <Field label="Year of study" type="number" value={form.yearOfStudy} onChange={(v) => setForm({ ...form, yearOfStudy: v })} />
          <Field label="Guardian name" value={form.guardianName} onChange={(v) => setForm({ ...form, guardianName: v })} />
          <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />

          {error && <p className="text-sm text-crimson">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ink text-parchment font-medium text-sm py-2.5 rounded-sm hover:bg-inkmuted transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add student'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required, disabled }) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        required={required}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm focus:border-brass transition-colors disabled:bg-parchmentdark disabled:text-slate"
      />
    </div>
  );
}
