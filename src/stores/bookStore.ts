import { Book, Chapter } from '@/models';
import { bookService, firestoreService } from '@/services';
import { auth } from '@/services/firebase';
import { makeAutoObservable, runInAction } from 'mobx';

import { IBookStore } from './types/bookStoreTypes';
import {
  findBookById,
  findChapterById,
  prepareStateForStorage,
  restoreStateFromStorage,
} from './utils/bookStoreUtils';

/**
 * MobX store for managing books
 */
export class BookStore implements IBookStore {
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
      }

      runInAction(() => {
        this.initialized = true;
        this.isLoading = false;
      });
    } catch (error) {
      console.error('Error initializing store:', error);
      runInAction(() => {
        this.initialized = true;
        this.isLoading = false;
      });
    }
  }

  /**
   * Save books to Firestore
   */
  async saveToStorage() {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        await firestoreService.saveBooks(currentUser.uid, this.books);

        // Save current state (current book, chapter, open chapters)
        await this.saveState();
      }
    } catch (error) {
      console.error('Error saving books:', error);
    }
  }

  /**
   * Save the current state to Firestore
   */
  async saveState(): Promise<void> {
    const currentUser = auth.currentUser;
    if (currentUser) {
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
   * Create a new book
   */
  async createBook(title: string) {
    const newBook = bookService.createBook(title);

    runInAction(() => {
      this.books.push(newBook);
      this.currentBook = newBook;
      this.currentChapter = null;
      this.openChapters = [];
    });

    await this.saveToStorage();
    return newBook;
  }

  /**
   * Select a book by ID
   */
  async selectBook(bookId: string) {
    const book = this.books.find(b => b.id === bookId);
    if (!book) return;

    runInAction(() => {
      this.currentBook = book;

      // Check if there are last opened chapters for this book
      const lastChapterIds = this.lastOpenChapterByBookId[bookId] || [];
      const chaptersToOpen: Chapter[] = [];
      let currentChapter: Chapter | null = null;

      // Find all last opened chapters that still exist
      if (lastChapterIds.length > 0) {
        for (const chapterId of lastChapterIds) {
          const chapter = book.chapters.find(c => c.id === chapterId);
          if (chapter) {
            chaptersToOpen.push(chapter);
          }
        }
      }

      // If no last opened chapters were found or they don't exist anymore, use the first chapter
      if (chaptersToOpen.length === 0 && book.chapters.length > 0) {
        const firstChapter = book.chapters[0];
        chaptersToOpen.push(firstChapter);
        currentChapter = firstChapter;
      } else if (chaptersToOpen.length > 0) {
        // Try to set the current chapter to the last active one
        const lastActiveChapterId = this.lastActiveChapterByBookId[bookId];
        if (lastActiveChapterId) {
          const activeChapter = book.chapters.find(c => c.id === lastActiveChapterId);
          if (activeChapter) {
            currentChapter = activeChapter;
          } else {
            // If the last active chapter no longer exists, use the first open chapter
            currentChapter = chaptersToOpen[0];
          }
        } else {
          // If no last active chapter is stored, use the first open chapter
          currentChapter = chaptersToOpen[0];
        }
      }

      if (chaptersToOpen.length > 0) {
        this.currentChapter = currentChapter;
        this.openChapters = chaptersToOpen;
      } else {
        this.currentChapter = null;
        this.openChapters = [];
      }
    });

    await this.saveToStorage();
  }

  /**
   * Create a new chapter
   */
  async createChapter(title: string): Promise<Chapter> {
    // This method is an alias for addChapter to match the IBookStore interface
    const newChapter = await this.addChapter(title);
    if (!newChapter) {
      throw new Error('Could not create chapter - no book selected');
    }
    return newChapter;
  }

  /**
   * Add a new chapter to the current book
   */
  async addChapter(title: string) {
    if (!this.currentBook) return null;

    // Use the bookService to create a chapter
    const updatedBook = bookService.createChapter(this.currentBook, title);
    const newChapter = updatedBook.chapters[updatedBook.chapters.length - 1];

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      this.currentChapter = newChapter;
      this.openChapters = [...this.openChapters, newChapter];
    });

    await this.saveToStorage();
    return newChapter;
  }

  /**
   * Handle updates to a specific chapter
   */
  private async handleChapterUpdate(chapterId: string, updatedBook: Book) {
    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;

      if (this.currentChapter?.id === chapterId) {
        const updatedChapter = this.findChapterOrSubchapterById(chapterId);
        this.currentChapter = updatedChapter;
        this.updateOpenChapter(updatedChapter);
      }
    });

    await this.saveToStorage();
  }

  /**
   * Update chapter content
   */
  async updateChapterContent(chapterId: string, content: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.updateChapterContent(this.currentBook, chapterId, content);
    await this.handleChapterUpdate(chapterId, updatedBook);
  }

  /**
   * Update chapter title
   */
  async updateChapterTitle(chapterId: string, title: string) {
    if (!this.currentBook) return;

    const updatedBook = bookService.updateChapterTitle(this.currentBook, chapterId, title);
    await this.handleChapterUpdate(chapterId, updatedBook);
  }

  /**
   * Update chapter target word count
   */
  async updateChapterTargetWordCount(chapterId: string, targetWordCount: string) {
    if (!this.currentBook) return;

    // Sanity check - validate that targetWordCount is a number
    const targetWordCountNum = Number(targetWordCount);
    if (isNaN(targetWordCountNum) && targetWordCount !== '') {
      return;
    }

    // Update the chapter with the new target word count
    const updatedBook = {
      ...this.currentBook,
      chapters: this.currentBook.chapters.map(chapter =>
        chapter.id === chapterId ? { ...chapter, targetWordCount } : chapter
      ),
    };

    await this.handleChapterUpdate(chapterId, updatedBook);
  }

  /**
   * Delete a chapter
   */
  async deleteChapter(chapterId: string) {
    if (!this.currentBook) return;

    // Cannot delete if it's the only chapter
    if (this.currentBook.chapters.length <= 1) {
      return;
    }

    const updatedBook = bookService.deleteChapter(this.currentBook, chapterId);
    const chapterIndex = this.currentBook.chapters.findIndex(c => c.id === chapterId);

    // Determine the new current chapter after deletion
    let newCurrentChapter: Chapter | null = null;

    // If we're deleting the current chapter, select a new one
    if (this.currentChapter?.id === chapterId) {
      // Try to select the chapter after the deleted one, or before if it was the last
      newCurrentChapter =
        updatedBook.chapters[chapterIndex] || updatedBook.chapters[chapterIndex - 1] || null;
    } else {
      // Keep the current chapter selected
      newCurrentChapter = this.currentChapter;
    }

    runInAction(() => {
      // Update the books array
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      this.currentChapter = newCurrentChapter;

      // Remove the deleted chapter from open chapters
      this.openChapters = this.openChapters.filter(c => c.id !== chapterId);

      // If no chapters are open but we have a current chapter, open it
      if (this.openChapters.length === 0 && newCurrentChapter) {
        this.openChapters = [newCurrentChapter];
      }

      // Update the list of open chapters for this book
      if (this.currentBook) {
        this.lastOpenChapterByBookId[this.currentBook.id] = this.openChapters.map(c => c.id);

        // Update last active chapter if needed
        if (
          this.lastActiveChapterByBookId[this.currentBook.id] === chapterId &&
          newCurrentChapter
        ) {
          this.lastActiveChapterByBookId[this.currentBook.id] = newCurrentChapter.id;
        }
      }
    });

    await this.saveToStorage();
  }

  /**
   * Helper method to update the current book and save it to storage
   * @param updatedBook The updated book to save
   */
  private async updateAndSaveBook(updatedBook: Book): Promise<void> {
    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
    });

    await this.saveToStorage();
  }

  /**
   * Reorder chapters
   */
  async reorderChapters(reorderedChapterIds: string[]) {
    if (!this.currentBook) return;

    // Ensure all chapters are accounted for
    if (reorderedChapterIds.length !== this.currentBook.chapters.length) {
      console.error('Reorder operation has a different number of chapters');
      return;
    }

    const updatedBook = bookService.reorderChapters(this.currentBook, reorderedChapterIds);
    
    await this.updateAndSaveBook(updatedBook);
  }

  /**
   * Delete the current book
   */
  async deleteBook(bookId: string) {
    const bookIndex = this.books.findIndex(b => b.id === bookId);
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

    const updatedBooks = this.books.filter(b => b.id !== bookId);

    runInAction(() => {
      this.books = updatedBooks;

      // If we deleted the current book, select a new one
      if (this.currentBook?.id === bookId) {
        // Try to select the book after the deleted one, or before if it was the last
        const newCurrentBook = updatedBooks[bookIndex] || updatedBooks[bookIndex - 1] || null;
        this.currentBook = newCurrentBook;

        if (newCurrentBook) {
          // Set the first chapter as current
          this.currentChapter = newCurrentBook.chapters[0] || null;
          this.openChapters = this.currentChapter ? [this.currentChapter] : [];
        } else {
          this.currentChapter = null;
          this.openChapters = [];
        }
      }
    });

    await this.saveToStorage();
  }

  /**
   * Update the title of the current book
   */
  async updateBookTitle(title: string) {
    if (!this.currentBook) return;

    const updatedBook = { ...this.currentBook, title };
    this.updateBookInState(updatedBook);
    this.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the author of the current book
   */
  async updateBookAuthor(author: string) {
    if (!this.currentBook) return;

    const updatedBook = { ...this.currentBook, author };
    this.updateBookInState(updatedBook);
    this.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the description of the current book
   */
  async updateBookDescription(description: string) {
    if (!this.currentBook) return;

    const updatedBook = { ...this.currentBook, description };
    this.updateBookInState(updatedBook);
    this.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the target word count of the current book
   */
  async updateBookTargetWordCount(targetWordCount: string) {
    if (!this.currentBook) return;

    const updatedBook = { ...this.currentBook, targetWordCount };
    this.updateBookInState(updatedBook);
    this.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Select a chapter as the current chapter
   */
  async selectChapter(chapterId: string) {
    if (!this.currentBook) return;

    // Use findChapterOrSubchapterById instead of directly checking currentBook.chapters
    const chapter = this.findChapterOrSubchapterById(chapterId);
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

    await this.saveToStorage();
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

    await this.saveToStorage();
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
  private updateOpenChapter(updatedChapter: Chapter | null) {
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
  private updateBookInState(updatedBook: Book) {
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

  /**
   * Add a new subchapter to the specified parent chapter
   */
  async createSubchapter(parentChapterId: string, title: string): Promise<Chapter | null> {
    if (!this.currentBook) return null;

    // Find parent chapter
    const parentChapter = this.findChapterOrSubchapterById(parentChapterId);
    if (!parentChapter) return null;

    // Use the bookService to create a subchapter
    const updatedBook = bookService.createSubchapter(this.currentBook, parentChapterId, title);

    // Find the newly created subchapter (last subchapter of the parent)
    const newSubchapter = this.getLastSubchapter(updatedBook, parentChapterId);
    if (!newSubchapter) return null;

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      this.currentChapter = newSubchapter;
      this.openChapters = [...this.openChapters, newSubchapter];
    });

    await this.saveToStorage();
    return newSubchapter;
  }

  /**
   * Helper method to get the last subchapter of a parent chapter
   */
  private getLastSubchapter(book: Book, parentChapterId: string): Chapter | null {
    const findParentWithSubchapters = (chapters: Chapter[]): Chapter | null => {
      for (const chapter of chapters) {
        if (
          chapter.id === parentChapterId &&
          chapter.subchapters &&
          chapter.subchapters.length > 0
        ) {
          return chapter;
        }

        if (chapter.subchapters && chapter.subchapters.length > 0) {
          const found = findParentWithSubchapters(chapter.subchapters);
          if (found) return found;
        }
      }
      return null;
    };

    const parent = findParentWithSubchapters(book.chapters);
    if (!parent || !parent.subchapters || parent.subchapters.length === 0) return null;

    return parent.subchapters[parent.subchapters.length - 1];
  }

  /**
   * Delete a subchapter
   */
  async deleteSubchapter(subchapterId: string): Promise<void> {
    if (!this.currentBook) return;

    // Check if the subchapter to delete is currently open or selected
    const isOpen = this.isChapterOpen(subchapterId);
    const isSelected = this.currentChapter?.id === subchapterId;

    // Use the bookService to delete the subchapter
    const updatedBook = bookService.deleteChapter(this.currentBook, subchapterId);

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;

      // Update the openChapters list if necessary
      if (isOpen) {
        this.openChapters = this.openChapters.filter(chapter => chapter.id !== subchapterId);
      }

      // Update the currentChapter if necessary
      if (isSelected && this.openChapters.length > 0) {
        this.currentChapter = this.openChapters[0];
      } else if (isSelected) {
        this.currentChapter = null;
      }
    });

    await this.saveToStorage();
  }

  /**
   * Select a subchapter
   */
  async selectSubchapter(subchapterId: string): Promise<void> {
    // This is the same as selecting a chapter
    await this.selectChapter(subchapterId);
  }

  /**
   * Update subchapter content
   */
  async updateSubchapterContent(subchapterId: string, content: string): Promise<void> {
    // This can use the same method as updating a chapter
    await this.updateChapterContent(subchapterId, content);
  }

  /**
   * Update subchapter title
   */
  async updateSubchapterTitle(subchapterId: string, title: string): Promise<void> {
    // This can use the same method as updating a chapter title
    await this.updateChapterTitle(subchapterId, title);
  }

  /**
   * Update subchapter target word count
   */
  async updateSubchapterTargetWordCount(
    subchapterId: string,
    targetWordCount: string
  ): Promise<void> {
    if (!this.currentBook) return;

    // Sanity check - validate that targetWordCount is a number
    const targetWordCountNum = Number(targetWordCount);
    if (isNaN(targetWordCountNum) && targetWordCount !== '') {
      return;
    }

    // Use bookService to recursively find and update the subchapter
    const updatedBook = bookService.updateChapterTargetWordCount(
      this.currentBook,
      subchapterId,
      targetWordCount
    );
    await this.handleChapterUpdate(subchapterId, updatedBook);
  }

  /**
   * Reorder subchapters
   */
  async reorderSubchapters(
    parentChapterId: string,
    reorderedSubchapterIds: string[]
  ): Promise<void> {
    if (!this.currentBook) return;

    const updatedBook = bookService.reorderSubchapters(
      this.currentBook,
      parentChapterId,
      reorderedSubchapterIds
    );

    await this.updateAndSaveBook(updatedBook);
  }

  /**
   * Find a chapter or subchapter by ID
   */
  findChapterOrSubchapterById(chapterId: string): Chapter | null {
    if (!this.currentBook) return null;
    return bookService.findChapterById(this.currentBook, chapterId);
  }

  /**
   * Clear the current chapter without affecting open chapters
   */
  clearCurrentChapter() {
    if (!this.currentBook) return;

    runInAction(() => {
      this.currentChapter = null;
      
      // Also update the last active chapter for this book
      if (this.currentBook) {
        delete this.lastActiveChapterByBookId[this.currentBook.id];
      }
    });

    this.saveToStorage();
  }
}

// Create a singleton instance
export const bookStore = new BookStore();
