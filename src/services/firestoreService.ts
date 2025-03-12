import { Book } from '@/models';
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';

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
      console.error('Error saving book to Firestore:', error);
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
      console.error('Error saving books to Firestore:', error);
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
      console.error('Error loading books from Firestore:', error);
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
      console.error('Error deleting book from Firestore:', error);
      throw error;
    }
  }
}

// Create a singleton instance
export const firestoreService = new FirestoreService();
