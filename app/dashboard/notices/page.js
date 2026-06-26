'use client';

import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';

export default function NoticesPage() {
  const [me, setMe] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('all');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    const meRes = await fetch('/api/auth/me');
    setMe((await meRes.json()).user);
    const res = await fetch('/api/notices');
    const data = await res.json();
    setNotices(data.notices || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const res = await fetch('/api/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, audience }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not post this notice.');
      setSaving(false);
      return;
    }

    setSaving(false);
    setModalOpen(false);
    setTitle('');
    setBody('');
    setAudience('all');
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Remove this notice?')) return;
    await fetch(`/api/notices/${id}`, { method: 'DELETE' });
    load();
  }

  const canPost = me?.role === 'admin' || me?.role === 'teacher';

  return (
    <div>
      <PageHeader
        eyebrow={me?.role === 'admin' ? 'Registrar' : me?.role === 'teacher' ? 'Faculty' : 'Student'}
        title="Notices"
        description="Announcements from the registrar and faculty."
        action={
          canPost && (
            <button
              onClick={() => setModalOpen(true)}
              className="bg-ink text-parchment text-sm font-medium px-4 py-2 rounded-sm hover:bg-inkmuted transition-colors"
            >
              Post notice
            </button>
          )
        }
      />

      {loading && <p className="text-slate text-sm">Loading…</p>}

      {!loading && notices.length === 0 && (
        <p className="text-slate text-sm">No notices have been posted yet.</p>
      )}

      <div className="space-y-3">
        {notices.map((n) => (
          <div key={n._id} className="bg-white border border-ink/10 rounded-sm p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg">{n.title}</h3>
                <p className="text-xs text-slate uppercase tracking-wide mt-1">
                  {n.postedBy?.name || 'Registrar'} · {new Date(n.createdAt).toLocaleDateString()}
                  {n.audience !== 'all' && ` · ${n.audience}`}
                </p>
              </div>
              {(me?.role === 'admin' || me?.id === n.postedBy?._id) && (
                <button onClick={() => handleDelete(n._id)} className="text-crimson hover:underline text-xs font-medium shrink-0">
                  Remove
                </button>
              )}
            </div>
            <p className="text-sm text-ink/80 mt-3 whitespace-pre-wrap">{n.body}</p>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} title="Post notice" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm focus:border-brass transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Message</label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm focus:border-brass transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm"
            >
              <option value="all">Everyone</option>
              <option value="students">Students only</option>
              <option value="teachers">Faculty only</option>
            </select>
          </div>

          {error && <p className="text-sm text-crimson">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ink text-parchment font-medium text-sm py-2.5 rounded-sm hover:bg-inkmuted transition-colors disabled:opacity-60"
          >
            {saving ? 'Posting…' : 'Post notice'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
