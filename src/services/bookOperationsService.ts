import { Book } from '@/models';
import { bookStore } from '@/stores/bookStore';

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
   * Create a new book and display a toast notification
   *
   * @param bookTitle The title for the new book
   * @param chapterTitle The title for the initial chapter
   * @param t Translation function
   * @returns The newly created book
   */
  async createBookWithToast(
    bookTitle: string,
    chapterTitle: string,
    t: TranslationFunction
  ): Promise<Book> {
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
    if (!bookStore.currentBook) return;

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
    const bookExists = bookStore.books.some(book => book.id === bookId);
    if (!bookExists) return;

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
    if (!bookStore.currentBook) return;

    const chapterExists = bookStore.currentBook.chapters.some(chapter => chapter.id === chapterId);
    if (!chapterExists) return;

    await bookStore.deleteChapter(chapterId);

    this.showToastNotification('editor.toasts.chapterDeleted', t);
  }

  /**
   * Select a book and optionally open a chapter
   *
   * @param bookId The ID of the book to select
   * @param chapterId Optional ID of a chapter to select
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
