import { auth, bookService, firestoreService } from '@/services';
import { makeAutoObservable, runInAction } from 'mobx';

import { bookStateStore } from './bookStateStore';
import { IBookOperationsStore } from './types/bookOperationsTypes';

/**
 * MobX store for managing book operations (CRUD)
 */
export class BookOperationsStore implements IBookOperationsStore {
  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Save books to Firestore
   */
  async saveToStorage() {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        await firestoreService.saveBooks(currentUser.uid, bookStateStore.books);

        // Save current state (current book, chapter, open chapters)
        await bookStateStore.saveState();
      }
    } catch (error) {
      console.error('Error saving books:', error);
    }
  }

  /**
   * Create a new book
   */
  async createBook(title: string) {
    const newBook = bookService.createBook(title);

    runInAction(() => {
      bookStateStore.books.push(newBook);
      bookStateStore.currentBook = newBook;
      bookStateStore.currentChapter = null;
      bookStateStore.openChapters = [];
    });

    await this.saveToStorage();
    return newBook;
  }

  /**
   * Import an existing book (e.g., from markdown)
   */
  async importBook(book: import('@/models').Book) {
    runInAction(() => {
      bookStateStore.books.push(book);
      bookStateStore.currentBook = book;
      bookStateStore.currentChapter = book.chapters[0] || null;
      bookStateStore.openChapters = book.chapters[0] ? [book.chapters[0]] : [];
    });

    await this.saveToStorage();
    return book;
  }

  /**
   * Delete the current book
   */
  async deleteBook(bookId: string) {
    const bookIndex = bookStateStore.books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) return;

    // Delete from Firestore first if user is logged in
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        await firestoreService.deleteBook(currentUser.uid, bookId);
      }
    } catch (error) {
      console.error('Error deleting book from Firestore:', error);
    }

    const updatedBooks = bookStateStore.books.filter(b => b.id !== bookId);

    runInAction(() => {
      bookStateStore.books = updatedBooks;

      // If we deleted the current book, select a new one
      if (bookStateStore.currentBook?.id === bookId) {
        // Try to select the book after the deleted one, or before if it was the last
        const newCurrentBook = updatedBooks[bookIndex] || updatedBooks[bookIndex - 1] || null;
        bookStateStore.currentBook = newCurrentBook;

        if (newCurrentBook) {
          // Set the first chapter as current
          bookStateStore.currentChapter = newCurrentBook.chapters[0] || null;
          bookStateStore.openChapters = bookStateStore.currentChapter
            ? [bookStateStore.currentChapter]
            : [];
        } else {
          bookStateStore.currentChapter = null;
          bookStateStore.openChapters = [];
        }
      }
    });

    await this.saveToStorage();
  }

  /**
   * Update the title of the current book
   */
  async updateBookTitle(title: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, title };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the author of the current book
   */
  async updateBookAuthor(author: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, author };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the description of the current book
   */
  async updateBookDescription(description: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, description };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the target word count of the current book
   */
  async updateBookTargetWordCount(targetWordCount: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, targetWordCount };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the cover image URL of the current book
   */
  async updateBookCoverImageUrl(coverImageUrl: string | null) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      coverImageUrl: coverImageUrl ?? undefined,
    };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }
}

// Create a singleton instance
export const bookOperationsStore = new BookOperationsStore();
