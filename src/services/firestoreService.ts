import { Book } from '@/models';
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';

import { errorService } from './errorService';
import { db } from './firebase';

/**
 * Service for handling Firestore database operations for books
 */
export class FirestoreService {
  /**
   * Save a book to Firestore
   */
  async saveBook(userId: string, book: Book): Promise<void> {
    try {
      const bookRef = doc(db, 'users', userId, 'books', book.id);
      await setDoc(bookRef, book);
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
      booksSnap.forEach(doc => {
        books.push(doc.data() as Book);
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
}

// Create a singleton instance
export const firestoreService = new FirestoreService();
