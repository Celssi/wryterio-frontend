import { Book } from '@/models';

const BOOKS_STORAGE_KEY = 'wryterio_books';
const STATE_STORAGE_KEY = 'wryterio_state';

/**
 * Type definition for book state
 */
export type BookStoreState = {
  currentBookId: string | null;
  currentChapterId: string | null;
  openChapterIds: string[];
};

/**
 * Service for handling local storage operations
 */
export class StorageService {
  /**
   * Save books to localStorage
   */
  saveBooks(books: Book[]): void {
    try {
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      console.error('Error saving books to localStorage:', error);
    }
  }

  /**
   * Load books from localStorage
   */
  loadBooks(): Book[] {
    try {
      const savedBooks = localStorage.getItem(BOOKS_STORAGE_KEY);
      if (savedBooks) {
        return JSON.parse(savedBooks);
      }
    } catch (error) {
      console.error('Error loading books from localStorage:', error);
    }
    return [];
  }

  /**
   * Save book state to localStorage
   */
  saveBookState(state: BookStoreState): Promise<void> {
    return new Promise((resolve) => {
      try {
        localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
        resolve();
      } catch (error) {
        console.error('Error saving state to localStorage:', error);
        resolve();
      }
    });
  }

  /**
   * Load book state from localStorage
   */
  loadBookState(): Promise<BookStoreState | null> {
    return new Promise((resolve) => {
      try {
        const savedState = localStorage.getItem(STATE_STORAGE_KEY);
        if (savedState) {
          resolve(JSON.parse(savedState));
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('Error loading state from localStorage:', error);
        resolve(null);
      }
    });
  }
}

// Create a singleton instance
export const storageService = new StorageService();
