import { Book, Chapter } from '@/models';
import { bookService, firestoreService, storageService } from '@/services';
import { auth } from '@/services/firebase';
import { makeAutoObservable, runInAction } from 'mobx';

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
      this.initialized = false;
      this.isLoading = false;
    });
  }

  /**
   * Initialize the store with data from Firestore or localStorage as fallback
   */
  async initialize() {
    this.isLoading = true;

    try {
      const currentUser = auth.currentUser;
      let savedBooks: Book[] = [];

      // If user is logged in, attempt to load from Firestore
      if (currentUser) {
        savedBooks = await firestoreService.loadBooks(currentUser.uid);
      }

      // If no books in Firestore or not logged in, load from localStorage as fallback
      if (savedBooks.length === 0) {
        savedBooks = storageService.loadBooks();

        // If user is logged in and we loaded from localStorage, save to Firestore
        if (currentUser && savedBooks.length > 0) {
          await firestoreService.saveBooks(currentUser.uid, savedBooks);
        }
      }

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
            // No saved state, initialize with the first book and chapter
            this.currentBook = savedBooks[0];
            if (this.currentBook && this.currentBook.chapters.length > 0) {
              this.currentChapter = this.currentBook.chapters[0];
              this.openChapters = [this.currentChapter];
            }
          }
        }

        this.initialized = true;
        this.isLoading = false;
      });
    } catch (error) {
      console.error('Error initializing books:', error);
      this.isLoading = false;
    }
  }

  /**
   * Save books to storage (Firestore if logged in, localStorage as fallback)
   */
  async saveToStorage() {
    try {
      // Always save to localStorage as a backup
      storageService.saveBooks(this.books);

      // If user is logged in, save to Firestore
      const currentUser = auth.currentUser;
      if (currentUser) {
        await firestoreService.saveBooks(currentUser.uid, this.books);
      }

      // Save current state (current book, chapter, open chapters)
      this.saveState();
    } catch (error) {
      console.error('Error saving books:', error);
    }
  }

  /**
   * Save current state to localStorage
   */
  private saveState() {
    const state: BookStoreState = {
      currentBookId: this.currentBook?.id || null,
      currentChapterId: this.currentChapter?.id || null,
      openChapterIds: this.openChapters.map(c => c.id),
    };

    try {
      localStorage.setItem('wryterio_state', JSON.stringify(state));
    } catch (error) {
      console.error('Error saving state to localStorage:', error);
    }
  }

  /**
   * Load state from localStorage
   */
  private loadState(): BookStoreState | null {
    try {
      const savedState = localStorage.getItem('wryterio_state');
      if (savedState) {
        return JSON.parse(savedState);
      }
    } catch (error) {
      console.error('Error loading state from localStorage:', error);
    }
    return null;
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

      // Reset chapter selection when changing books
      if (book.chapters.length > 0) {
        this.currentChapter = book.chapters[0];
        this.openChapters = [book.chapters[0]];
      } else {
        this.currentChapter = null;
        this.openChapters = [];
      }
    });

    await this.saveToStorage();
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
        const updatedChapter = updatedBook.chapters.find(c => c.id === chapterId) || null;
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

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
    });

    await this.saveToStorage();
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

    const updatedBook = bookService.updateBookTitle(this.currentBook, title);

    runInAction(() => {
      this.updateBookInState(updatedBook);
      this.currentBook = updatedBook;
    });

    await this.saveToStorage();
  }

  /**
   * Select a chapter as the current chapter
   */
  async selectChapter(chapterId: string) {
    if (!this.currentBook) return;

    const chapter = this.currentBook.chapters.find(c => c.id === chapterId);
    if (!chapter) return;

    runInAction(() => {
      this.currentChapter = chapter;

      // If the chapter isn't already open, open it
      if (!this.isChapterOpen(chapterId)) {
        this.openChapters = [...this.openChapters, chapter];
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
        this.currentChapter =
          updatedOpenChapters[chapterIndex] || updatedOpenChapters[chapterIndex - 1] || null;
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
}

// Create a singleton instance
export const bookStore = new BookStore();
