import { Book, Chapter } from '@/models';

import { BookStoreState } from '../types/bookStoreTypes';

export function findBookById(books: Book[], bookId: string): Book | undefined {
  return books.find(book => book.id === bookId);
}

export function findChapterById(
  books: Book[],
  chapterId: string
): { book: Book; chapter: Chapter } | undefined {
  for (const book of books) {
    const chapter = book.chapters.find(c => c.id === chapterId);
    if (chapter) {
      return { book, chapter };
    }
  }
  return undefined;
}

export function prepareStateForStorage(
  currentBook: Book | null,
  currentChapter: Chapter | null,
  openChapters: Chapter[],
  lastOpenChapterByBookId: Record<string, string[]> = {},
  lastActiveChapterByBookId: Record<string, string> = {}
): BookStoreState {
  return {
    currentBookId: currentBook?.id || null,
    currentChapterId: currentChapter?.id || null,
    openChapterIds: openChapters.map(chapter => chapter.id),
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
  let currentBook: Book | null = null;
  let currentChapter: Chapter | null = null;
  const openChapters: Chapter[] = [];
  const lastOpenChapterByBookId = state.lastOpenChapterByBookId || {};
  const lastActiveChapterByBookId = state.lastActiveChapterByBookId || {};

  if (state.currentBookId) {
    currentBook = findBookById(books, state.currentBookId) || null;
  }

  if (state.currentChapterId && currentBook) {
    currentChapter =
      currentBook.chapters.find(chapter => chapter.id === state.currentChapterId) || null;
  }

  if (state.openChapterIds && state.openChapterIds.length > 0) {
    for (const chapterId of state.openChapterIds) {
      const result = findChapterById(books, chapterId);
      if (result) {
        openChapters.push(result.chapter);
      }
    }
  }

  return {
    currentBook,
    currentChapter,
    openChapters,
    lastOpenChapterByBookId,
    lastActiveChapterByBookId,
  };
}
