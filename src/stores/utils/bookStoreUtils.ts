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
    const chapter = book.chapters.find(chapter => chapter.id === chapterId);
    if (chapter) {
      return { book, chapter };
    }
  }
  return undefined;
}

/**
 * Prepare state for saving to localStorage
 */
export function prepareStateForStorage(
  currentBook: Book | null,
  currentChapter: Chapter | null,
  openChapters: Chapter[]
): BookStoreState {
  return {
    currentBookId: currentBook?.id || null,
    currentChapterId: currentChapter?.id || null,
    openChapterIds: openChapters.map(chapter => chapter.id),
  };
}

/**
 * Restore state from localStorage data
 */
export function restoreStateFromStorage(
  books: Book[],
  state: BookStoreState
): {
  currentBook: Book | null;
  currentChapter: Chapter | null;
  openChapters: Chapter[];
} {
  // Default values
  let currentBook: Book | null = null;
  let currentChapter: Chapter | null = null;
  const openChapters: Chapter[] = [];

  // Restore current book if it exists
  if (state.currentBookId) {
    currentBook = findBookById(books, state.currentBookId) || null;
  }

  // Restore current chapter if it exists
  if (state.currentChapterId && currentBook) {
    currentChapter =
      currentBook.chapters.find(chapter => chapter.id === state.currentChapterId) || null;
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

  return { currentBook, currentChapter, openChapters };
} 