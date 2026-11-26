import { Book } from '@/models';
import { auth } from '@/services';
import { bookOperationsStore, bookStateStore, chapterOperationsStore } from '@/stores';

import { toastService, TranslationFunction } from './toastService';

class BookOperationsService {
  private showToastNotification(translationKey: string, t: TranslationFunction): void {
    toastService.showTranslatedToast(translationKey, t);
  }

  async createBookWithToast(
    bookTitle: string,
    chapterTitle: string,
    t: TranslationFunction
  ): Promise<Book | null> {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return null;
    }

    const newBook = await bookOperationsStore.createBook(bookTitle);
    await chapterOperationsStore.addChapter(chapterTitle);

    this.showToastNotification('editor.toasts.bookCreated', t);

    return newBook;
  }

  async addChapterWithToast(chapterTitle: string, t: TranslationFunction): Promise<void> {
    const currentUser = auth.currentUser;
    if (!currentUser || !bookStateStore.currentBook) {
      return;
    }

    await chapterOperationsStore.addChapter(chapterTitle);
    this.showToastNotification('editor.toasts.chapterCreated', t);
  }

  async deleteBookWithToast(bookId: string, t: TranslationFunction): Promise<void> {
    await bookOperationsStore.deleteBook(bookId);
    this.showToastNotification('editor.toasts.bookDeleted', t);
  }

  async deleteChapterWithToast(chapterId: string, t: TranslationFunction): Promise<void> {
    await chapterOperationsStore.deleteChapter(chapterId);
    this.showToastNotification('editor.toasts.chapterDeleted', t);
  }

  async selectBook(bookId: string, chapterId?: string): Promise<void> {
    await bookStateStore.selectBook(bookId);

    if (chapterId) {
      await bookStateStore.selectChapter(chapterId);
    }
  }
}

export const bookOperationsService = new BookOperationsService();
