'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Sign-in failed.');
        setLoading(false);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError('Could not reach the server. Try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Ink panel with the registry seal — the page's signature element */}
      <div className="hidden lg:flex relative bg-ink text-parchment flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
          <div className="w-full h-full" style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 38px, rgba(247,244,236,1) 39px)',
          }} />
        </div>

        <div className="relative z-10">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-brasslight">Est. 1894</p>
          <h1 className="font-display text-4xl mt-3 leading-tight">
            Ridgeway College<br />Campus Registry
          </h1>
        </div>

        <div className="relative z-10 flex items-center gap-6">
          <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <circle cx="48" cy="48" r="45" stroke="#D4A646" strokeWidth="1.5" />
            <circle cx="48" cy="48" r="36" stroke="#D4A646" strokeWidth="1" />
            <text x="48" y="38" textAnchor="middle" fill="#D4A646" fontFamily="var(--font-display)" fontSize="11" letterSpacing="2">REGISTRAR</text>
            <text x="48" y="62" textAnchor="middle" fill="#D4A646" fontFamily="var(--font-display)" fontSize="20" fontWeight="600">RC</text>
            <text x="48" y="74" textAnchor="middle" fill="#D4A646" fontFamily="var(--font-display)" fontSize="9" letterSpacing="1.5">OFFICIAL</text>
          </svg>
          <p className="font-display text-sm text-slate leading-relaxed max-w-[220px]">
            Every enrollment, attendance mark, and notice — kept in one ledger of record.
          </p>
        </div>
      </div>

      {/* Login card */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-brass">Est. 1894</p>
            <h1 className="font-display text-2xl mt-2">Ridgeway College</h1>
          </div>

          <h2 className="font-display text-2xl mb-1">Sign in to the registry</h2>
          <p className="text-slate text-sm mb-8">Use the credentials issued by your department.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2.5 text-sm focus:border-brass transition-colors"
                placeholder="you@ridgeway.edu"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-ink/15 rounded-sm px-3.5 py-2.5 text-sm focus:border-brass transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-crimson bg-crimson/10 border border-crimson/20 rounded-sm px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ink text-parchment font-medium text-sm py-2.5 rounded-sm hover:bg-inkmuted transition-colors disabled:opacity-60"
            >
              {loading ? 'Verifying…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-ink/10 text-xs text-slate space-y-1">
            <p className="font-medium text-ink">Demo accounts (after seeding):</p>
            <p className="font-mono">admin@ridgeway.edu / admin123</p>
            <p className="font-mono">teacher@ridgeway.edu / teacher123</p>
            <p className="font-mono">student@ridgeway.edu / student123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
