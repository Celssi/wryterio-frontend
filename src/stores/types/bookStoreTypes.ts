import { Book, Chapter } from '@/models';

/**
 * State that is saved to localStorage when using offline mode
 */
export type BookStoreState = {
  currentBookId: string | null;
  currentChapterId: string | null;
  openChapterIds: string[];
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
  updateBookTitle(bookId: string, title: string): Promise<void>;
  
  // Chapter operations
  createChapter(title: string): Promise<Chapter>;
  deleteChapter(chapterId: string): Promise<void>;
  selectChapter(chapterId: string): Promise<void>;
  closeChapter(chapterId: string): void;
  updateChapterContent(chapterId: string, content: string): Promise<void>;
  updateChapterTitle(chapterId: string, title: string): Promise<void>;
  reorderChapters(reorderedChapterIds: string[]): Promise<void>;
  
  // Utility methods
  saveState(): Promise<void>;
  loadState(): Promise<void>;
  findBookById(bookId: string): Book | undefined;
  findChapterById(chapterId: string): { book: Book; chapter: Chapter } | undefined;
} 