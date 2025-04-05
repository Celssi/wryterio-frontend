import { Book, Chapter } from '@/models';

import { BookStoreState } from '../types/bookStoreTypes';

/**
 * Find a book by its ID in the books array
 */
export function findBookById(books: Book[], bookId: string): Book | undefined {
  return books.find(book => book.id === bookId);
}

/**
 * Find a chapter and its parent book by chapter ID
 */
export function findChapterById(
  books: Book[],
  chapterId: string
): { book: Book; chapter: Chapter } | undefined {
  for (const book of books) {
    // Helper function to recursively search through chapters and subchapters
    const findChapterRecursively = (chapters: Chapter[]): Chapter | null => {
      for (const chapter of chapters) {
        if (chapter.id === chapterId) {
          return chapter;
        }

        if (chapter.subchapters && chapter.subchapters.length > 0) {
          const found = findChapterRecursively(chapter.subchapters);
          if (found) return found;
        }
      }
      return null;
    };

    const chapter = findChapterRecursively(book.chapters);
    if (chapter) {
      return { book, chapter };
    }
  }
  return undefined;
}

/**
 * Prepare state for saving to Firestore
 */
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

/**
 * Restore state from Firestore data
 */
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
  // Default values
  let currentBook: Book | null = null;
  let currentChapter: Chapter | null = null;
  const openChapters: Chapter[] = [];
  const lastOpenChapterByBookId = state.lastOpenChapterByBookId || {};
  const lastActiveChapterByBookId = state.lastActiveChapterByBookId || {};

  // Restore current book if it exists
  if (state.currentBookId) {
    currentBook = findBookById(books, state.currentBookId) || null;
  }

  // Restore current chapter if it exists
  if (state.currentChapterId && currentBook) {
    // Helper function to find a chapter by ID in a nested structure
    const findChapterById = (chapters: Chapter[]): Chapter | null => {
      for (const chapter of chapters) {
        if (chapter.id === state.currentChapterId) {
          return chapter;
        }

        if (chapter.subchapters && chapter.subchapters.length > 0) {
          const found = findChapterById(chapter.subchapters);
          if (found) return found;
        }
      }
      return null;
    };

    currentChapter = findChapterById(currentBook.chapters);
  }

  // Restore open chapters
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
