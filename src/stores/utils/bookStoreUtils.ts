import type { Book, Chapter } from '@/models';

import type { BookStoreState } from '../types/bookStoreTypes';

export function findBookById(books: Book[], bookId: string): Book | undefined {
  return books.find(book => book.id === bookId);
}

/**
 * Orders books for display: the book that was opened most recently (the
 * largest `lastOpenedAt`) first, followed by the remaining books sorted
 * alphabetically by title. Books without a `lastOpenedAt` timestamp (e.g.
 * documents created before the field existed) are treated as alphabetical.
 */
export function sortBooksForDisplay(books: Book[]): Book[] {
  const mostRecent = books.reduce<Book | null>((latest, book) => {
    if (book.lastOpenedAt === undefined) return latest;
    if (latest === null) return book;
    return book.lastOpenedAt > (latest.lastOpenedAt ?? -Infinity) ? book : latest;
  }, null);

  const rest = books
    .filter(book => book.id !== mostRecent?.id)
    .toSorted((a, b) => a.title.localeCompare(b.title));

  return mostRecent ? [mostRecent, ...rest] : rest;
}

function buildChapterLookup(books: Book[]): Map<string, { book: Book; chapter: Chapter }> {
  const lookup = new Map<string, { book: Book; chapter: Chapter }>();
  for (const book of books) {
    for (const chapter of book.chapters) {
      lookup.set(chapter.id, { book, chapter });
    }
  }
  return lookup;
}

export function findChapterById(
  books: Book[],
  chapterId: string
): { book: Book; chapter: Chapter } | undefined {
  return buildChapterLookup(books).get(chapterId);
}

export function chaptersInBook(book: Book, chapters: Chapter[]): Chapter[] {
  const chapterById = new Map(book.chapters.map(chapter => [chapter.id, chapter]));
  const seen = new Set<string>();
  const result: Chapter[] = [];
  for (const chapter of chapters) {
    const match = chapterById.get(chapter.id);
    if (match && !seen.has(match.id)) {
      seen.add(match.id);
      result.push(match);
    }
  }
  return result;
}

/**
 * Resolve which chapters should be open when selecting a book, using only
 * chapters that still belong to that book. The last active chapter is added
 * to the open set if it still exists.
 */
export function resolveOpenChaptersForBook(
  book: Book,
  lastOpenChapterIds: string[] | undefined,
  lastActiveChapterId: string | undefined
): { openChapters: Chapter[]; currentChapter: Chapter | null } {
  const chapterById = new Map(book.chapters.map(chapter => [chapter.id, chapter]));
  const openChapters: Chapter[] = [];
  const seen = new Set<string>();

  for (const chapterId of lastOpenChapterIds || []) {
    const chapter = chapterById.get(chapterId);
    if (chapter && !seen.has(chapter.id)) {
      seen.add(chapter.id);
      openChapters.push(chapter);
    }
  }

  const lastActive = lastActiveChapterId ? (chapterById.get(lastActiveChapterId) ?? null) : null;
  if (lastActive && !seen.has(lastActive.id)) {
    openChapters.push(lastActive);
  }

  if (openChapters.length === 0 && book.chapters.length > 0) {
    return { openChapters: [book.chapters[0]], currentChapter: book.chapters[0] };
  }

  if (openChapters.length === 0) {
    return { openChapters: [], currentChapter: null };
  }

  return {
    openChapters,
    currentChapter: lastActive ?? openChapters[0],
  };
}

export function prepareStateForStorage(
  currentBook: Book | null,
  currentChapter: Chapter | null,
  openChapters: Chapter[],
  lastOpenChapterByBookId: Record<string, string[]> = {},
  lastActiveChapterByBookId: Record<string, string> = {}
): BookStoreState {
  const openInCurrentBook = currentBook ? chaptersInBook(currentBook, openChapters) : [];
  const currentChapterInBook =
    currentBook && currentChapter
      ? (currentBook.chapters.find(chapter => chapter.id === currentChapter.id) ?? null)
      : null;

  return {
    currentBookId: currentBook?.id || null,
    currentChapterId: currentChapterInBook?.id || null,
    openChapterIds: openInCurrentBook.map(chapter => chapter.id),
    lastOpenChapterByBookId,
    lastActiveChapterByBookId,
  };
}

export function restoreStateFromStorage(
  books: Book[],
  state: BookStoreState
): {
  currentBook: Book | null;
  currentChapter: Chapter | null;
  openChapters: Chapter[];
  lastOpenChapterByBookId: Record<string, string[]>;
  lastActiveChapterByBookId: Record<string, string>;
} {
  const lastOpenChapterByBookId = state.lastOpenChapterByBookId || {};
  const lastActiveChapterByBookId = state.lastActiveChapterByBookId || {};
  const currentBook = state.currentBookId ? findBookById(books, state.currentBookId) || null : null;

  if (!currentBook) {
    return {
      currentBook: null,
      currentChapter: null,
      openChapters: [],
      lastOpenChapterByBookId,
      lastActiveChapterByBookId,
    };
  }

  const rememberedOpenIds =
    state.openChapterIds && state.openChapterIds.length > 0
      ? state.openChapterIds
      : lastOpenChapterByBookId[currentBook.id];
  const rememberedActiveId = state.currentChapterId || lastActiveChapterByBookId[currentBook.id];
  const { openChapters, currentChapter } = resolveOpenChaptersForBook(
    currentBook,
    rememberedOpenIds,
    rememberedActiveId
  );

  return {
    currentBook,
    currentChapter,
    openChapters,
    lastOpenChapterByBookId,
    lastActiveChapterByBookId,
  };
}
