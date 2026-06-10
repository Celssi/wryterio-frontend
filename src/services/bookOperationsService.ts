import { Book } from '@/models';
import { auth } from '@/services';
import { bookOperationsStore, bookStateStore, chapterOperationsStore } from '@/stores';

import { dialogService } from './dialogService';
import { subscriptionService } from './subscriptionService';
import { toastService, TranslationFunction } from './toastService';

/**
 * Service for handling book operations with UI-level logic
 */
class BookOperationsService {
  /**
   * Helper method to show a toast notification using a translation key
   *
   * @param translationKey The key for the toast message in translations
   * @param t Translation function
   */
  private showToastNotification(translationKey: string, t: TranslationFunction): void {
    toastService.showTranslatedToast(translationKey, t);
  }

  /**
   * Show subscription upgrade dialog
   *
   * @param type The type of limit reached ('book' or 'chapter')
   * @returns Promise that resolves to true if user wants to upgrade
   */
  private showUpgradeDialog(type: 'book' | 'chapter'): void {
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
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return null;
    }

    const currentBookCount = bookStateStore.books.length;
    const canCreateMore = await subscriptionService.canCreateMoreBooks(
      currentUser.uid,
      currentBookCount
    );

    if (!canCreateMore) {
      this.showUpgradeDialog('book');
      return null;
    }

    const newBook = await bookOperationsStore.createBook(bookTitle);
    await chapterOperationsStore.addChapter(chapterTitle);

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
    const currentUser = auth.currentUser;
    if (!currentUser || !bookStateStore.currentBook) {
      return;
    }

    const currentChapterCount = bookStateStore.currentBook.chapters.length;
    const canCreateMore = await subscriptionService.canCreateMoreChapters(
      currentUser.uid,
      currentChapterCount
    );

    if (!canCreateMore) {
      this.showUpgradeDialog('chapter');
      return;
    }

    await chapterOperationsStore.addChapter(chapterTitle);
    this.showToastNotification('editor.toasts.chapterCreated', t);
  }

  /**
   * Delete a book and display a toast notification
   *
   * @param bookId The ID of the book to delete
   * @param t Translation function
   */
  async deleteBookWithToast(bookId: string, t: TranslationFunction): Promise<void> {
    await bookOperationsStore.deleteBook(bookId);
    this.showToastNotification('editor.toasts.bookDeleted', t);
  }

  /**
   * Delete a chapter and display a toast notification
   *
   * @param chapterId The ID of the chapter to delete
   * @param t Translation function
   */
  async deleteChapterWithToast(chapterId: string, t: TranslationFunction): Promise<void> {
    await chapterOperationsStore.deleteChapter(chapterId);
    this.showToastNotification('editor.toasts.chapterDeleted', t);
  }

  /**
   * Select a book and optionally a chapter
   *
   * @param bookId The ID of the book to select
   * @param chapterId Optional ID of the chapter to select
   */
  async selectBook(bookId: string, chapterId?: string): Promise<void> {
    await bookStateStore.selectBook(bookId);

    if (chapterId) {
      await bookStateStore.selectChapter(chapterId);
    }
  }
}

export const bookOperationsService = new BookOperationsService();
