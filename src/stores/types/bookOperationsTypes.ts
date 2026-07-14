import { Book, BookLanguage } from '@/models';

/**
 * Interface for the BookOperationsStore
 * This store manages CRUD operations on books
 */
export interface IBookOperationsStore {
  // Book operations
  createBook(title: string): Promise<Book>;
  deleteBook(bookId: string): Promise<void>;
  updateBookTitle(title: string): Promise<void>;
  updateBookAuthor(author: string): Promise<void>;
  updateBookDescription(description: string): Promise<void>;
  updateBookTargetWordCount(targetWordCount: string): Promise<void>;
  updateBookDedication(dedication: string): Promise<void>;
  updateBookLang(lang: BookLanguage | ''): Promise<void>;
  saveToStorage(): Promise<void>;
}
