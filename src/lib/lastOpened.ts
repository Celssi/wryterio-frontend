/** Per-user, per-device memory of the last opened book and chapter. */
export type LastOpened = { bookId: string; chapterId?: string };

const key = (uid: string) => `wryterio:lastOpened:${uid}`;

export function readLastOpened(uid: string): LastOpened | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastOpened>;
    return typeof parsed.bookId === 'string' ? (parsed as LastOpened) : null;
  } catch {
    return null;
  }
}

export function writeLastOpened(uid: string, bookId?: string, chapterId?: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (!bookId) return;
    localStorage.setItem(key(uid), JSON.stringify({ bookId, chapterId }));
  } catch {
    /* storage unavailable (private mode) */
  }
}
