import { makeAutoObservable, runInAction } from 'mobx';
import { Book, Chapter } from '../models';
import { bookService, storageService } from '../services';

/**
 * MobX store for managing books
 */
export class BookStore {
  books: Book[] = [];
  currentBook: Book | null = null;
  currentChapter: Chapter | null = null;
  initialized: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Initialize the store with data from localStorage
   */
  initialize() {
    // Only initialize once
    if (this.initialized) return;

    const savedBooks = storageService.loadBooks();

    runInAction(() => {
      this.books = savedBooks;
      if (savedBooks.length > 0) {
        this.currentBook = savedBooks[0];
        this.currentChapter = savedBooks[0].chapters[0] || null;
      }
      this.initialized = true;
    });
  }

  /**
   * Save the current state to localStorage
   */
  saveToStorage() {
    storageService.saveBooks(this.books);
  }

  /**
   * Create a new book
   */
  createBook(title: string) {
    const newBook = bookService.createBook(title);
    runInAction(() => {
      this.books.push(newBook);
      this.currentBook = newBook;
    });
    this.saveToStorage();
    return newBook;
  }

  /**
   * Select a book
   */
  selectBook(bookId: string) {
    const book = this.books.find(b => b.id === bookId) || null;
    runInAction(() => {
      this.currentBook = book;
      this.currentChapter = book?.chapters[0] || null;
    });
  }

  /**
   * Add a chapter to the current book
   */
  addChapter(title: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.createChapter(this.currentBook, title);
    const newChapter = updatedBook.chapters[updatedBook.chapters.length - 1];

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      this.currentChapter = newChapter;
    });
    this.saveToStorage();
  }

  /**
   * Update chapter content
   */
  updateChapterContent(chapterId: string, content: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.updateChapterContent(this.currentBook, chapterId, content);
    const updatedChapter = updatedBook.chapters.find(c => c.id === chapterId) || null;

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      if (this.currentChapter?.id === chapterId) {
        this.currentChapter = updatedChapter;
      }
    });
    this.saveToStorage();
  }

  /**
   * Update chapter title
   */
  updateChapterTitle(chapterId: string, title: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.updateChapterTitle(this.currentBook, chapterId, title);
    const updatedChapter = updatedBook.chapters.find(c => c.id === chapterId) || null;

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      if (this.currentChapter?.id === chapterId) {
        this.currentChapter = updatedChapter;
      }
    });
    this.saveToStorage();
  }

  /**
   * Delete a chapter
   */
  deleteChapter(chapterId: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.deleteChapter(this.currentBook, chapterId);

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      if (this.currentChapter?.id === chapterId) {
        this.currentChapter = updatedBook.chapters[0] || null;
      }
    });
    this.saveToStorage();
  }

  /**
   * Delete a book
   */
  deleteBook(bookId: string) {
    const bookToDelete = this.books.find(b => b.id === bookId);
    if (!bookToDelete) return;

    runInAction(() => {
      this.books = this.books.filter(b => b.id !== bookId);

      // If the deleted book was the current one, select another book
      if (this.currentBook?.id === bookId) {
        if (this.books.length > 0) {
          this.currentBook = this.books[0];
          this.currentChapter = this.books[0].chapters[0] || null;
        } else {
          this.currentBook = null;
          this.currentChapter = null;
        }
      }
    });
    this.saveToStorage();
  }

  /**
   * Update book title
   */
  updateBookTitle(title: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.updateBookTitle(this.currentBook, title);

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
    });
    this.saveToStorage();
  }

  /**
   * Select a chapter
   */
  selectChapter(chapterId: string) {
    if (!this.currentBook) return;

    const chapter = this.currentBook.chapters.find(c => c.id === chapterId) || null;

    runInAction(() => {
      this.currentChapter = chapter;
    });
  }

  /**
   * Helper to update a book in the books array
   */
  private updateBookInState(updatedBook: Book) {
    const index = this.books.findIndex(b => b.id === updatedBook.id);
    if (index >= 0) {
      this.books[index] = updatedBook;
    }
  }
}

// Create a singleton instance
export const bookStore = new BookStore();
