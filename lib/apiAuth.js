import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';

/**
 * Resolves the current session and optionally enforces allowed roles.
 * Returns { session } on success, or { error } (a NextResponse) to return immediately.
 */
export async function requireSession(allowedRoles) {
  const session = await getSessionFromCookies();

  if (!session) {
    return { error: NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 }) };
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    return {
      error: NextResponse.json(
        { error: "You don't have permission to do that." },
        { status: 403 }
      ),
    };
  }

  return { session };
}
