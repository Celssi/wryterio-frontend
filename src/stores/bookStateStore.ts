import { readLastOpened, writeLastOpened } from '@/lib/lastOpened';
import { Book, Chapter } from '@/models';
import { auth, errorService, firestoreService } from '@/services';
import { ErrorCategory } from '@/services/errorService';
import { makeAutoObservable, runInAction } from 'mobx';

import { IBookStateStore } from './types/bookStateTypes';
import {
  chaptersInBook,
  findBookById,
  findChapterById,
  prepareStateForStorage,
  resolveOpenChaptersForBook,
  restoreStateFromStorage,
  sortBooksForDisplay,
} from './utils/bookStoreUtils';

/**
 * MobX store for managing book state (selection, navigation)
 */
export class BookStateStore implements IBookStateStore {
  books: Book[] = [];
  currentBook: Book | null = null;
  currentChapter: Chapter | null = null;
  openChapters: Chapter[] = [];
  lastOpenChapterByBookId: Record<string, string[]> = {};
  lastActiveChapterByBookId: Record<string, string> = {};
  initialized: boolean = false;
  isLoading: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Books ordered for display: the most recently opened book first,
   * the rest alphabetically by title.
   */
  get displayBooks(): Book[] {
    return sortBooksForDisplay(this.books);
  }

  /**
   * Reset the store state completely
   * This should be called when a user logs out
   */
  resetState() {
    runInAction(() => {
      this.books = [];
      this.currentBook = null;
      this.currentChapter = null;
      this.openChapters = [];
      this.lastOpenChapterByBookId = {};
      this.lastActiveChapterByBookId = {};
      this.initialized = false;
      this.isLoading = false;
    });
  }

  /**
   * Initialize the store with data from Firestore
   */
  async initialize() {
    this.isLoading = true;

    try {
      const currentUser = auth.currentUser;

      // Only proceed if user is logged in
      if (currentUser) {
        // Load books from Firestore
        const savedBooks = await firestoreService.loadBooks(currentUser.uid);

        if (savedBooks.length > 0) {
          runInAction(() => {
            this.books = savedBooks;
          });
        }

        // Load state (current book, chapter, and open chapters)
        await this.loadState();
        await this.restoreLastOpenedFromDevice(currentUser.uid);
      }

      runInAction(() => {
        this.initialized = true;
        this.isLoading = false;
      });
    } catch (error) {
      errorService.handleError({
        message: 'Failed to load your books. Please try again.',
        category: ErrorCategory.DATABASE,
        originalError: error,
        context: { operation: 'initialize' },
      });
      runInAction(() => {
        this.initialized = true;
        this.isLoading = false;
      });
    }
  }

  /**
   * Reopen the book and chapter last used on this device when the synced
   * state did not restore one (e.g. it was never saved or failed to load).
   */
  private async restoreLastOpenedFromDevice(uid: string): Promise<void> {
    if (this.currentBook) return;
    const last = readLastOpened(uid);
    if (!last || !this.books.some(book => book.id === last.bookId)) return;
    await this.selectBook(last.bookId);
    if (last.chapterId && this.findChapterInCurrentBook(last.chapterId)) {
      await this.selectChapter(last.chapterId);
    }
  }

  /**
   * Save the current state to Firestore
   */
  async saveState(): Promise<void> {
    const currentUser = auth.currentUser;
    if (currentUser) {
      writeLastOpened(currentUser.uid, this.currentBook?.id, this.currentChapter?.id);
      const state = prepareStateForStorage(
        this.currentBook,
        this.currentChapter,
        this.openChapters,
        this.lastOpenChapterByBookId,
        this.lastActiveChapterByBookId
      );
      await firestoreService.saveBookState(currentUser.uid, state);
    }
  }

  /**
   * Load state from Firestore
   */
  async loadState(): Promise<void> {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const state = await firestoreService.loadBookState(currentUser.uid);
      if (state) {
        const {
          currentBook,
          currentChapter,
          openChapters,
          lastOpenChapterByBookId,
          lastActiveChapterByBookId,
        } = restoreStateFromStorage(this.books, state);

        runInAction(() => {
          this.currentBook = currentBook;
          this.currentChapter = currentChapter;
          this.openChapters = openChapters;
          this.lastOpenChapterByBookId = lastOpenChapterByBookId || {};
          this.lastActiveChapterByBookId = lastActiveChapterByBookId || {};
        });
      }
    }
  }

  /**
   * Select a book by ID
   */
  async selectBook(bookId: string) {
    const book = this.books.find(b => b.id === bookId);
    if (!book) return;

    runInAction(() => {
      const previousBook = this.currentBook;
      if (previousBook && previousBook.id !== bookId) {
        this.lastOpenChapterByBookId[previousBook.id] = chaptersInBook(
          previousBook,
          this.openChapters
        ).map(chapter => chapter.id);
        if (
          this.currentChapter &&
          previousBook.chapters.some(chapter => chapter.id === this.currentChapter?.id)
        ) {
          this.lastActiveChapterByBookId[previousBook.id] = this.currentChapter.id;
        }
      }

      const { openChapters, currentChapter } = resolveOpenChaptersForBook(
        book,
        this.lastOpenChapterByBookId[bookId],
        this.lastActiveChapterByBookId[bookId]
      );

      this.currentBook = book;
      this.openChapters = openChapters;
      this.currentChapter = currentChapter;
      this.lastOpenChapterByBookId[bookId] = openChapters.map(chapter => chapter.id);
      if (currentChapter) {
        this.lastActiveChapterByBookId[bookId] = currentChapter.id;
      } else {
        delete this.lastActiveChapterByBookId[bookId];
      }

      // Record when this book was opened so the display order (most recently
      // opened first) stays correct even when the same book is reselected.
      book.lastOpenedAt = Date.now();
    });

    await this.saveState();
  }

  /**
   * Select a chapter as the current chapter
   */
  async selectChapter(chapterId: string) {
    if (!this.currentBook) return;

    const chapter = this.findChapterInCurrentBook(chapterId);
    if (!chapter) return;

    runInAction(() => {
      this.currentChapter = chapter;

      // If the chapter isn't already open, open it
      if (!this.isChapterOpen(chapterId)) {
        this.openChapters = [...this.openChapters, chapter];
      }

      // Save all open chapters for this book
      if (this.currentBook) {
        this.lastOpenChapterByBookId[this.currentBook.id] = this.openChapters.map(c => c.id);
        // Save this as the last active chapter for this book
        this.lastActiveChapterByBookId[this.currentBook.id] = chapterId;
      }
    });

    await this.saveState();
  }

  /**
   * Close a chapter in the editor
   */
  async closeChapter(chapterId: string) {
    if (!this.currentBook) return;

    // Cannot close the chapter if it's the only one open
    if (this.openChapters.length <= 1) return;

    const chapterIndex = this.openChapters.findIndex(c => c.id === chapterId);
    if (chapterIndex === -1) return;

    const updatedOpenChapters = this.openChapters.filter(c => c.id !== chapterId);

    runInAction(() => {
      this.openChapters = updatedOpenChapters;

      // If we closed the current chapter, select a new one
      if (this.currentChapter?.id === chapterId) {
        // Try to select the chapter after the closed one, or before if it was the last
        const newCurrentChapter =
          updatedOpenChapters[chapterIndex] || updatedOpenChapters[chapterIndex - 1] || null;
        this.currentChapter = newCurrentChapter;

        // Update the last active chapter if we're changing it
        if (this.currentBook && newCurrentChapter) {
          this.lastActiveChapterByBookId[this.currentBook.id] = newCurrentChapter.id;
        }
      }

      // Update the list of open chapters for this book
      if (this.currentBook) {
        this.lastOpenChapterByBookId[this.currentBook.id] = updatedOpenChapters.map(c => c.id);
      }
    });

    await this.saveState();
  }

  /**
   * Check if a chapter is currently open
   */
  isChapterOpen(chapterId: string): boolean {
    return this.openChapters.some(c => c.id === chapterId);
  }

  /**
   * Update a chapter in the open chapters array
   */
  updateOpenChapter(updatedChapter: Chapter | null) {
    if (!updatedChapter) return;

    // Find and update the chapter in the open chapters array
    const openChapterIndex = this.openChapters.findIndex(c => c.id === updatedChapter.id);
    if (openChapterIndex !== -1) {
      const updatedOpenChapters = [...this.openChapters];
      updatedOpenChapters[openChapterIndex] = updatedChapter;
      this.openChapters = updatedOpenChapters;
    }
  }

  /**
   * Update a book in the books array
   */
  updateBookInState(updatedBook: Book) {
    const bookIndex = this.books.findIndex(b => b.id === updatedBook.id);
    if (bookIndex !== -1) {
      const updatedBooks = [...this.books];
      updatedBooks[bookIndex] = updatedBook;
      this.books = updatedBooks;
    }
  }

  /**
   * Find a book by its ID
   */
  findBookById(bookId: string): Book | undefined {
    return findBookById(this.books, bookId);
  }

  /**
   * Find a chapter and its parent book by chapter ID
   */
  findChapterById(chapterId: string): { book: Book; chapter: Chapter } | undefined {
    return findChapterById(this.books, chapterId);
  }

  findChapterInCurrentBook(chapterId: string): Chapter | null {
    if (!this.currentBook) return null;
    return this.currentBook.chapters.find(c => c.id === chapterId) ?? null;
  }

  /**
   * Clear the current chapter without affecting open chapters
   */
  async clearCurrentChapter() {
    if (!this.currentBook) return;

    runInAction(() => {
      this.currentChapter = null;

      // Also update the last active chapter for this book
      if (this.currentBook) {
        delete this.lastActiveChapterByBookId[this.currentBook.id];
      }
    });

    await this.saveState();
  }
}

// Create a singleton instance
export const bookStateStore = new BookStateStore();
