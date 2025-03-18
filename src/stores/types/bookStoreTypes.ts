import { Book, Chapter } from '@/models';

/**
 * State that is saved to Firestore for user persistence
 */
export type BookStoreState = {
  currentBookId: string | null;
  currentChapterId: string | null;
  openChapterIds: string[];
  lastOpenChapterByBookId: Record<string, string[]>; // Map of bookId -> array of last opened chapter IDs
  lastActiveChapterByBookId: Record<string, string>; // Map of bookId -> ID of the last active chapter
};

/**
 * Interface for the BookStore class
 * This helps with maintaining a consistent API
 */
export interface IBookStore {
  // State properties
  books: Book[];
  currentBook: Book | null;
  currentChapter: Chapter | null;
  openChapters: Chapter[];
  initialized: boolean;
  isLoading: boolean;

  // Core methods
  initialize(): Promise<void>;
  resetState(): void;

  // Book operations
  createBook(title: string): Promise<Book>;
  deleteBook(bookId: string): Promise<void>;
  selectBook(bookId: string): Promise<void>;
  updateBookTitle(title: string): Promise<void>;
  updateBookAuthor(author: string): Promise<void>;
  updateBookDescription(description: string): Promise<void>;
  updateBookTargetWordCount(targetWordCount: string): Promise<void>;

  // Chapter operations
  createChapter(title: string): Promise<Chapter>;
  deleteChapter(chapterId: string): Promise<void>;
  selectChapter(chapterId: string): Promise<void>;
  closeChapter(chapterId: string): void;
  clearCurrentChapter(): void;
  updateChapterContent(chapterId: string, content: string): Promise<void>;
  updateChapterTitle(chapterId: string, title: string): Promise<void>;
  reorderChapters(reorderedChapterIds: string[]): Promise<void>;

  // Subchapter operations
  createSubchapter(parentChapterId: string, title: string): Promise<Chapter | null>;
  deleteSubchapter(subchapterId: string): Promise<void>;
  selectSubchapter(subchapterId: string): Promise<void>;
  updateSubchapterContent(subchapterId: string, content: string): Promise<void>;
  updateSubchapterTitle(subchapterId: string, title: string): Promise<void>;
  updateSubchapterTargetWordCount(subchapterId: string, targetWordCount: string): Promise<void>;
  reorderSubchapters(parentChapterId: string, reorderedSubchapterIds: string[]): Promise<void>;

  // Utility methods
  saveState(): Promise<void>;
  loadState(): Promise<void>;
  findBookById(bookId: string): Book | undefined;
  findChapterById(chapterId: string): { book: Book; chapter: Chapter } | undefined;
  findChapterOrSubchapterById(chapterId: string): Chapter | null;
}
