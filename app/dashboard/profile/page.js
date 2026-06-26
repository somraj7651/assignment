'use client';

import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';

export default function ProfilePage() {
  const [me, setMe] = useState(null);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      setMe(data.user);
      setPhone(data.user?.phone || '');
      setLoading(false);
    })();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    const payload = { phone };
    if (password) payload.password = password;

    const res = await fetch(`/api/users/${me.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not save changes.');
      setSaving(false);
      return;
    }

    setMessage('Changes saved.');
    setPassword('');
    setSaving(false);
  }

  if (loading || !me) return <p className="text-slate text-sm">Loading…</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Update your contact details or change your password."
      />

      <div className="bg-white border border-ink/10 rounded-sm p-6 max-w-md">
        <dl className="space-y-3 mb-6 text-sm">
          <div className="flex justify-between ledger-row pb-2">
            <dt className="text-slate">Name</dt>
            <dd className="font-medium">{me.name}</dd>
          </div>
          <div className="flex justify-between ledger-row pb-2">
            <dt className="text-slate">Email</dt>
            <dd className="font-medium">{me.email}</dd>
          </div>
          <div className="flex justify-between ledger-row pb-2">
            <dt className="text-slate">Role</dt>
            <dd className="font-medium capitalize">{me.role}</dd>
          </div>
          {me.registryId && (
            <div className="flex justify-between">
              <dt className="text-slate">Registry ID</dt>
              <dd className="font-mono text-xs">{me.registryId}</dd>
            </div>
          )}
        </dl>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t border-ink/10">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm focus:border-brass transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">New password</label>
            <input
              type="password"
              value={password}
              placeholder="Leave blank to keep current password"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2 text-sm focus:border-brass transition-colors"
            />
          </div>

          {error && <p className="text-sm text-crimson">{error}</p>}
          {message && <p className="text-sm text-forest">{message}</p>}

          <button
            type="submit"
            disabled={saving}
            className="bg-ink text-parchment text-sm font-medium px-4 py-2 rounded-sm hover:bg-inkmuted transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
