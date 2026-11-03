import { getPatreonUser, PatreonApiError, refreshAccessToken } from '@/lib/patreon';
import { getSession } from '@/lib/session';
import { NextResponse } from 'next/server';

/** Refresh the access token this long before it expires. */
const REFRESH_AHEAD_MS = 7 * 24 * 60 * 60 * 1000;
/** Re-ask Patreon about the membership at most this often. */
const VERIFY_TTL_MS = 6 * 60 * 60 * 1000;
/**
 * When Patreon cannot be reached or our credentials stop working, a member
 * verified within this window keeps premium access instead of dropping to Free.
 */
const GRACE_PERIOD_MS = 7 * 24 * 60 * 60 * 1000;

type StatusSession = Awaited<ReturnType<typeof getSession>>;

function withinGrace(session: StatusSession, now: number) {
  return Boolean(
    session.isPatron && session.patronVerifiedAt && now - session.patronVerifiedAt < GRACE_PERIOD_MS
  );
}

async function ensureFreshToken(session: StatusSession, now: number) {
  const expiresAt = session.tokenExpiresAt ?? 0;
  if (!session.refreshToken || now < expiresAt - REFRESH_AHEAD_MS) return;

  try {
    const tokens = await refreshAccessToken(session.refreshToken);
    session.accessToken = tokens.accessToken;
    session.refreshToken = tokens.refreshToken || session.refreshToken;
    session.tokenExpiresAt = now + tokens.expiresIn * 1000;
    session.needsReconnect = false;
  } catch (error) {
    // Permanent failure (revoked or invalid refresh token): ask the user to
    // reconnect. Transient failures are retried on the next status check.
    if (error instanceof PatreonApiError && error.permanent) {
      session.needsReconnect = true;
    }
    console.warn('Patreon token refresh failed', error);
  }
}

async function verifyMembership(session: StatusSession, now: number) {
  if (!session.accessToken || session.needsReconnect) return;
  const verifiedAt = session.patronVerifiedAt ?? 0;
  if (now - verifiedAt < VERIFY_TTL_MS) return;

  try {
    const user = await getPatreonUser(session.accessToken);
    session.isPatron = user.isPatron;
    session.patronVerifiedAt = now;
  } catch (error) {
    if (error instanceof PatreonApiError && error.permanent) {
      session.needsReconnect = true;
    }
    console.warn('Patreon membership check failed', error);
  }
}

export async function GET() {
  const session = await getSession();

  if (!session.isLoggedIn) {
    return NextResponse.json({ isLoggedIn: false, isPatron: false });
  }

  const now = Date.now();
  // Sessions created before patronVerifiedAt existed: treat the stored status
  // as verified now so existing members get the grace period too.
  if (session.patronVerifiedAt === undefined && session.isPatron) {
    session.patronVerifiedAt = now - VERIFY_TTL_MS;
  }

  await ensureFreshToken(session, now);
  await verifyMembership(session, now);

  const isPatron = session.needsReconnect ? withinGrace(session, now) : session.isPatron;

  // Always re-save: keeps the rolling cookie alive and persists refreshed tokens.
  await session.save();

  return NextResponse.json({
    isLoggedIn: true,
    isPatron,
    needsReconnect: Boolean(session.needsReconnect),
    userName: session.patreonUserName,
  });
}

export async function POST() {
  const session = await getSession();
  session.destroy();

  return NextResponse.json({ success: true });
}
