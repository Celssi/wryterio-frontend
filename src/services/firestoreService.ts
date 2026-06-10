import { Book } from '@/models';
import { normalizeBookChapters } from '@/utils/chapterUtils';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, Timestamp } from 'firebase/firestore';

import { errorService } from './errorService';
import { db } from './firebase';

/**
 * Firestore rejects `undefined` anywhere in document data. Recursively omit those fields
 * while preserving `null`, primitives, Timestamps, and Dates.
 */
function stripUndefinedDeep(value: unknown): unknown {
  if (value === undefined) return value;
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Timestamp) return value;
  if (value instanceof Date) return value;
  if (Array.isArray(value)) {
    return value.map(stripUndefinedDeep);
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === undefined) continue;
    out[k] = stripUndefinedDeep(v);
  }
  return out;
}

/**
 * Validate that data has the required Book structure
 */
function isValidBook(data: unknown): data is Book {
  if (!data || typeof data !== 'object') return false;
  const record = data as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    Array.isArray(record.chapters)
  );
}

/**
 * Validate that data has the required BookStoreState structure
 */
function isValidBookStoreState(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const record = data as Record<string, unknown>;
  return (
    (record.currentBookId === null || typeof record.currentBookId === 'string') &&
    (record.currentChapterId === null || typeof record.currentChapterId === 'string') &&
    Array.isArray(record.openChapterIds)
  );
}

/**
 * Type definition for book state
 */
export type BookStoreState = {
  currentBookId: string | null;
  currentChapterId: string | null;
  openChapterIds: string[];
  lastOpenChapterByBookId: Record<string, string[]>;
  lastActiveChapterByBookId: Record<string, string>;
};

/**
 * Service for handling Firestore database operations for books
 */
class FirestoreService {
  /**
   * Save a book to Firestore
   */
  async saveBook(userId: string, book: Book): Promise<void> {
    try {
      const bookRef = doc(db, 'users', userId, 'books', book.id);
      await setDoc(bookRef, stripUndefinedDeep(book) as Record<string, unknown>);
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'save book');
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Save all books to Firestore
   */
  async saveBooks(userId: string, books: Book[]): Promise<void> {
    try {
      // Create batch operations for future optimization if needed
      const savePromises = books.map(book => this.saveBook(userId, book));
      await Promise.all(savePromises);
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'save all books');
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Load all books from Firestore for a user
   */
  async loadBooks(userId: string): Promise<Book[]> {
    try {
      const booksRef = collection(db, 'users', userId, 'books');
      const booksSnap = await getDocs(booksRef);

      const books: Book[] = [];
      booksSnap.forEach(docSnapshot => {
        const data = docSnapshot.data();
        if (isValidBook(data)) {
          books.push(normalizeBookChapters(data));
        } else {
          console.error('Invalid book data structure:', docSnapshot.id);
        }
      });

      return books;
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'load books');
      errorService.handleError(errorDetails);
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }
  }

  /**
   * Delete a book from Firestore
   */
  async deleteBook(userId: string, bookId: string): Promise<void> {
    try {
      const bookRef = doc(db, 'users', userId, 'books', bookId);
      await deleteDoc(bookRef);
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'delete book');
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Save book state to Firestore
   */
  async saveBookState(userId: string, state: BookStoreState): Promise<void> {
    try {
      const stateRef = doc(db, 'users', userId, 'state', 'bookState');
      await setDoc(stateRef, stripUndefinedDeep(state) as Record<string, unknown>);
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'save state');
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Load book state from Firestore
   */
  async loadBookState(userId: string): Promise<BookStoreState | null> {
    try {
      const stateRef = doc(db, 'users', userId, 'state', 'bookState');
      const stateSnap = await getDoc(stateRef);

      if (stateSnap.exists()) {
        const data = stateSnap.data();
        if (isValidBookStoreState(data)) {
          return data as BookStoreState;
        } else {
          console.error('Invalid book state structure');
          return null;
        }
      } else {
        return null;
      }
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'load state');
      errorService.handleError(errorDetails);
      return null;
    }
  }
}

// Create a singleton instance
export const firestoreService = new FirestoreService();
