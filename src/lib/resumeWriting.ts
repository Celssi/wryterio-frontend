const RESUME_WRITING_KEY = 'wryterio:resumeWriting';

export type WritingPlace = {
  from: number;
  to: number;
  scrollTop: number;
};

function placeKey(chapterId: string) {
  return `wryterio:writingPlace:${chapterId}`;
}

export function rememberWriting() {
  try {
    localStorage.setItem(RESUME_WRITING_KEY, '1');
  } catch {
    /* private mode */
  }
}

export function forgetWriting() {
  try {
    localStorage.removeItem(RESUME_WRITING_KEY);
  } catch {
    /* private mode */
  }
}

export function shouldResumeWriting(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(RESUME_WRITING_KEY) === '1';
  } catch {
    return false;
  }
}

export function readWritingPlace(chapterId: string): WritingPlace | null {
  try {
    const raw = localStorage.getItem(placeKey(chapterId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WritingPlace>;
    if (
      typeof parsed.from !== 'number' ||
      typeof parsed.to !== 'number' ||
      typeof parsed.scrollTop !== 'number'
    ) {
      return null;
    }
    return { from: parsed.from, to: parsed.to, scrollTop: parsed.scrollTop };
  } catch {
    return null;
  }
}

export function writeWritingPlace(chapterId: string, place: WritingPlace) {
  try {
    localStorage.setItem(placeKey(chapterId), JSON.stringify(place));
  } catch {
    /* private mode */
  }
}
