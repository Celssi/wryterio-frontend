import { Book, Chapter } from '@/models';

/**
 * Interface for the BookStateStore
 * This store manages the selection and state of books and chapters
 */
export interface IBookStateStore {
  // State properties
  books: Book[];
  /** Books ordered for display: most recently opened first, then alphabetical. */
  displayBooks: Book[];
  currentBook: Book | null;
  currentChapter: Chapter | null;
  openChapters: Chapter[];
  initialized: boolean;
  isLoading: boolean;
  lastOpenChapterByBookId: Record<string, string[]>;
  lastActiveChapterByBookId: Record<string, string>;

  // Core methods
  initialize(): Promise<void>;
  resetState(): void;

  // State operations
  selectBook(bookId: string): Promise<void>;
  selectChapter(chapterId: string): Promise<void>;
  closeChapter(chapterId: string): Promise<void>;
  clearCurrentChapter(): void;
  isChapterOpen(chapterId: string): boolean;

  // State persistence
  saveState(): Promise<void>;
  loadState(): Promise<void>;

  // Utility methods
  findBookById(bookId: string): Book | undefined;
  findChapterById(chapterId: string): { book: Book; chapter: Chapter } | undefined;
  findChapterInCurrentBook(chapterId: string): Chapter | null;
  updateOpenChapter(updatedChapter: Chapter | null): void;
  updateBookInState(updatedBook: Book): void;
}
