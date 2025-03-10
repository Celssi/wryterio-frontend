import { Book } from '../models';

const BOOKS_STORAGE_KEY = 'wryterio_books';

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
   * Clear all stored books
   */
  clearBooks(): void {
    try {
      localStorage.removeItem(BOOKS_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing books from localStorage:', error);
    }
  }
}

// Create a singleton instance
export const storageService = new StorageService();
