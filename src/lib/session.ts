import { getIronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

interface SessionData {
  isLoggedIn: boolean;
  isPatron: boolean;
  patreonUserId?: string;
  patreonUserName?: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
  /** Last time Patreon confirmed the membership (ms epoch). */
  patronVerifiedAt?: number;
  /** Set when the stored Patreon credentials stopped working and the user must reconnect. */
  needsReconnect?: boolean;
}

/** Session lifetime; renewed on every status check (rolling). */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;

const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'patreon_session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
};

const defaultSession: SessionData = {
  isLoggedIn: false,
  isPatron: false,
};

export async function getSession() {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);

  if (!session.isLoggedIn) {
    session.isLoggedIn = defaultSession.isLoggedIn;
    session.isPatron = defaultSession.isPatron;
  }

  return session;
}
