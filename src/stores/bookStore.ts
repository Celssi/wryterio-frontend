import { makeAutoObservable, runInAction } from 'mobx';

import { Book, Chapter } from '@/models';
import { bookService, storageService } from '@/services';

// Define a type for the state we're saving
type BookStoreState = {
  currentBookId: string | null;
  currentChapterId: string | null;
  openChapterIds: string[];
};

/**
 * MobX store for managing books
 */
export class BookStore {
  books: Book[] = [];
  currentBook: Book | null = null;
  currentChapter: Chapter | null = null;
  openChapters: Chapter[] = [];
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
    // Load state (current book, chapter, and open chapters)
    const savedState = this.loadState();

    runInAction(() => {
      this.books = savedBooks;

      if (savedBooks.length > 0) {
        // If we have a saved state, restore it
        if (savedState) {
          // Restore current book
          const bookToRestore = savedState.currentBookId
            ? savedBooks.find(b => b.id === savedState.currentBookId)
            : null;

          this.currentBook = bookToRestore || savedBooks[0];

          if (this.currentBook) {
            // Restore current chapter
            if (savedState.currentChapterId) {
              this.currentChapter =
                this.currentBook.chapters.find(c => c.id === savedState.currentChapterId) ||
                this.currentBook.chapters[0] ||
                null;
            } else {
              this.currentChapter = this.currentBook.chapters[0] || null;
            }

            // Restore open chapters
            if (savedState.openChapterIds.length > 0) {
              this.openChapters = savedState.openChapterIds
                .map(id => this.currentBook!.chapters.find(c => c.id === id))
                .filter(Boolean) as Chapter[];

              // If no open chapters were restored, open the current chapter
              if (this.openChapters.length === 0 && this.currentChapter) {
                this.openChapters = [this.currentChapter];
              }
            } else if (this.currentChapter) {
              this.openChapters = [this.currentChapter];
            }
          }
        } else {
          // Default behavior if no saved state
          this.currentBook = savedBooks[0];
          this.currentChapter = savedBooks[0].chapters[0] || null;
          if (this.currentChapter) {
            this.openChapters = [this.currentChapter];
          }
        }
      }

      this.initialized = true;
    });
  }

  /**
   * Save the current state to localStorage
   */
  saveToStorage() {
    storageService.saveBooks(this.books);
    this.saveState();
  }

  /**
   * Save the current state (current book, chapter, and open chapters)
   */
  private saveState() {
    const state: BookStoreState = {
      currentBookId: this.currentBook?.id || null,
      currentChapterId: this.currentChapter?.id || null,
      openChapterIds: this.openChapters.map(c => c.id),
    };

    localStorage.setItem('bookStoreState', JSON.stringify(state));
  }

  /**
   * Load the saved state
   */
  private loadState(): BookStoreState | null {
    const savedState = localStorage.getItem('bookStoreState');
    if (!savedState) return null;

    try {
      return JSON.parse(savedState) as BookStoreState;
    } catch (e) {
      console.warn(e);
      return null;
    }
  }

  /**
   * Create a new book
   */
  createBook(title: string) {
    const newBook = bookService.createBook(title);
    runInAction(() => {
      this.books.push(newBook);
      this.currentBook = newBook;
      // Clear open chapters when creating a new book
      this.openChapters = [];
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
      if (this.currentBook?.id !== bookId) {
        // Close all tabs when switching books
        this.openChapters = [];
      }
      this.currentBook = book;
      // If there's a first chapter, open and select it
      if (book?.chapters.length) {
        const firstChapter = book.chapters[0];
        this.currentChapter = firstChapter;
        this.openChapter(firstChapter.id);
      } else {
        this.currentChapter = null;
      }
    });
    this.saveToStorage();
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
      // Automatically open the new chapter
      this.openChapter(newChapter.id);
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
      // Also update in open chapters
      this.updateOpenChapter(updatedChapter);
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
      // Also update in open chapters
      this.updateOpenChapter(updatedChapter);
    });
    this.saveToStorage();
  }

  /**
   * Update the target word count for a chapter
   */
  updateChapterTargetWordCount(chapterId: string, targetWordCount: string) {
    if (!this.currentBook) return;

    // Create updated book with the new target word count
    const updatedBook = {
      ...this.currentBook,
      chapters: this.currentBook.chapters.map(chapter =>
        chapter.id === chapterId ? { ...chapter, targetWordCount } : chapter
      ),
    };

    const updatedChapter = updatedBook.chapters.find(c => c.id === chapterId) || null;

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
      if (this.currentChapter?.id === chapterId) {
        this.currentChapter = updatedChapter;
      }
      // Also update in open chapters
      this.updateOpenChapter(updatedChapter);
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

      // Remove from open chapters
      this.closeChapter(chapterId);

      // If the deleted chapter was the current one, select another open chapter or the first chapter
      if (this.currentChapter?.id === chapterId) {
        if (this.openChapters.length > 0) {
          this.currentChapter = this.openChapters[0];
        } else if (updatedBook.chapters.length > 0) {
          this.currentChapter = updatedBook.chapters[0];
          this.openChapter(updatedBook.chapters[0].id);
        } else {
          this.currentChapter = null;
        }
      }
    });
    this.saveToStorage();
  }

  /**
   * Reorder chapters in the current book
   */
  reorderChapters(reorderedChapterIds: string[]) {
    if (!this.currentBook) return;

    const updatedBook = bookService.reorderChapters(this.currentBook, reorderedChapterIds);

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;

      // Update current chapter if it's still in the book
      if (this.currentChapter) {
        this.currentChapter =
          updatedBook.chapters.find(c => c.id === this.currentChapter?.id) || null;
      }

      // Update open chapters to maintain their order in the tabs
      if (this.openChapters.length > 0) {
        this.openChapters = this.openChapters
          .map(openChapter => updatedBook.chapters.find(c => c.id === openChapter.id))
          .filter(Boolean) as Chapter[];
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
        // Clear open chapters
        this.openChapters = [];

        if (this.books.length > 0) {
          this.currentBook = this.books[0];
          this.currentChapter = this.books[0].chapters[0] || null;
          // Open the first chapter if it exists
          if (this.currentChapter) {
            this.openChapter(this.currentChapter.id);
          }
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
      // Open the chapter if not already open
      if (chapter && !this.isChapterOpen(chapterId)) {
        this.openChapter(chapterId);
      }
    });
    this.saveToStorage();
  }

  /**
   * Open a chapter in a tab
   */
  openChapter(chapterId: string) {
    if (!this.currentBook) return;

    const chapter = this.currentBook.chapters.find(c => c.id === chapterId) || null;
    if (!chapter) return;

    runInAction(() => {
      if (!this.isChapterOpen(chapterId)) {
        this.openChapters.push(chapter);
      }
      this.currentChapter = chapter;
    });
    this.saveToStorage();
  }

  /**
   * Close a chapter tab
   */
  closeChapter(chapterId: string) {
    runInAction(() => {
      const index = this.openChapters.findIndex(c => c.id === chapterId);
      if (index >= 0) {
        this.openChapters.splice(index, 1);

        // If we closed the current chapter, select another open chapter
        if (this.currentChapter?.id === chapterId) {
          if (this.openChapters.length > 0) {
            // Prefer to select the chapter to the left if possible
            const newIndex = Math.min(index, this.openChapters.length - 1);
            this.currentChapter = this.openChapters[newIndex];
          } else {
            this.currentChapter = null;
          }
        }
      }
    });
    this.saveToStorage();
  }

  /**
   * Check if a chapter is already open
   */
  isChapterOpen(chapterId: string): boolean {
    return this.openChapters.some(c => c.id === chapterId);
  }

  /**
   * Update an open chapter when it changes
   */
  private updateOpenChapter(updatedChapter: Chapter | null) {
    if (!updatedChapter) return;

    const index = this.openChapters.findIndex(c => c.id === updatedChapter.id);
    if (index >= 0) {
      this.openChapters[index] = updatedChapter;
    }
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
