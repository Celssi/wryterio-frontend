import { User } from 'firebase/auth';

export async function syncSessionCookie(user: User): Promise<void> {
  const token = await user.getIdToken();
  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  if (!response.ok) {
    throw new Error(`Session could not be created (${response.status})`);
  }
}

/** Only our own protected pages are valid targets for the `from` parameter. */
export function signInDestination(from: string | null): string {
  return from && /^\/(editor|profile)(\/|$)/.test(from) ? from : '/editor';
}

/**
 * Creates the session and opens a protected page with a full page load, because the
 * router may have cached the redirect to /login it got before the session existed.
 */
export async function openWithSession(user: User, destination: string): Promise<void> {
  await syncSessionCookie(user);

  // Without this check a server that rejects the new session would cause a reload loop.
  const probe = await fetch(destination, { redirect: 'manual', cache: 'no-store' });
  if (!probe.ok) {
    throw new Error('The server did not accept the new session');
  }

  window.location.replace(destination);
}

export async function clearSessionCookie(): Promise<void> {
  await fetch('/api/auth/session', { method: 'DELETE' });
}
