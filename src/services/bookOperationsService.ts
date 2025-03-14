import { Book } from '@/models';
import { auth } from '@/services/firebase';
import { bookStore } from '@/stores/bookStore';

import { dialogService, subscriptionService } from './index';
import { toastService } from './toastService';

/**
 * Type definition for translation function
 */
export type TranslationFunction = {
  (key: string, params?: object): string;
  raw: (key: string) => { title: string; message: string };
};

/**
 * Service for handling book operations with UI-level logic
 */
export class BookOperationsService {
  /**
   * Helper method to show a toast notification using a translation key
   *
   * @param translationKey The key for the toast message in translations
   * @param t Translation function
   */
  private showToastNotification(translationKey: string, t: TranslationFunction): void {
    const toastData = t.raw(translationKey) as { title: string; message: string };
    toastService.success(toastData.title, toastData.message);
  }

  /**
   * Show subscription upgrade dialog
   *
   * @param type The type of limit reached ('book' or 'chapter')
   * @returns Promise that resolves to true if user wants to upgrade
   */
  private showUpgradeDialog(type: 'book' | 'chapter'): void {
    // Open the pricing dialog with the type of limit reached
    dialogService.openDialog('pricing', { limitType: type });
  }

  /**
   * Create a new book and display a toast notification
   *
   * @param bookTitle The title for the new book
   * @param chapterTitle The title for the initial chapter
   * @param t Translation function
   * @returns The newly created book or null if creation was blocked
   */
  async createBookWithToast(
    bookTitle: string,
    chapterTitle: string,
    t: TranslationFunction
  ): Promise<Book | null> {
    // Check if user can create more books
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return null;
    }

    const currentBookCount = bookStore.books.length;
    const canCreateMore = await subscriptionService.canCreateMoreBooks(
      currentUser.uid,
      currentBookCount
    );

    if (!canCreateMore) {
      // Show pricing dialog with book limit type
      this.showUpgradeDialog('book');
      return null;
    }

    // Create the book
    const newBook = await bookStore.createBook(bookTitle);
    await bookStore.addChapter(chapterTitle);

    this.showToastNotification('editor.toasts.bookCreated', t);

    return newBook;
  }

  /**
   * Add a new chapter to the current book and display a toast notification
   *
   * @param chapterTitle The title for the new chapter
   * @param t Translation function
   */
  async addChapterWithToast(chapterTitle: string, t: TranslationFunction): Promise<void> {
    // Check if user can create more chapters
    const currentUser = auth.currentUser;
    if (!currentUser || !bookStore.currentBook) {
      return;
    }

    const currentChapterCount = bookStore.currentBook.chapters.length;
    const canCreateMore = await subscriptionService.canCreateMoreChapters(
      currentUser.uid,
      currentChapterCount
    );

    if (!canCreateMore) {
      // Show pricing dialog with chapter limit type
      this.showUpgradeDialog('chapter');
      return;
    }

    // Add the chapter
    await bookStore.addChapter(chapterTitle);
    this.showToastNotification('editor.toasts.chapterCreated', t);
  }

  /**
   * Delete a book and display a toast notification
   *
   * @param bookId The ID of the book to delete
   * @param t Translation function
   */
  async deleteBookWithToast(bookId: string, t: TranslationFunction): Promise<void> {
    await bookStore.deleteBook(bookId);
    this.showToastNotification('editor.toasts.bookDeleted', t);
  }

  /**
   * Delete a chapter and display a toast notification
   *
   * @param chapterId The ID of the chapter to delete
   * @param t Translation function
   */
  async deleteChapterWithToast(chapterId: string, t: TranslationFunction): Promise<void> {
    await bookStore.deleteChapter(chapterId);
    this.showToastNotification('editor.toasts.chapterDeleted', t);
  }

  /**
   * Select a book and optionally a chapter
   *
   * @param bookId The ID of the book to select
   * @param chapterId Optional ID of the chapter to select
   */
  async selectBook(bookId: string, chapterId?: string): Promise<void> {
    await bookStore.selectBook(bookId);

    if (chapterId) {
      await bookStore.selectChapter(chapterId);
    }
  }
}

// Export a singleton instance
export const bookOperationsService = new BookOperationsService();
