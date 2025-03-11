import { chapterService } from './chapterService';
import { toastService } from './toastService';

import { Book, Chapter } from '@/models';
import { bookStore } from '@/stores/bookStore';

/**
 * Service for handling book operations with UI-level logic
 */
export class BookOperationsService {
  /**
   * Create a new book and display a toast notification
   *
   * @param bookTitle The title for the new book
   * @param chapterTitle The title for the initial chapter
   * @param t Translation function
   * @returns The newly created book
   */
  createBookWithToast(bookTitle: string, chapterTitle: string, t: any): Book {
    const newBook = bookStore.createBook(bookTitle);
    bookStore.addChapter(chapterTitle);

    const toastData = t.raw('editor.toasts.bookCreated') as { title: string; message: string };
    toastService.success(toastData.title, toastData.message);

    return newBook;
  }

  /**
   * Add a new chapter to the current book and display a toast notification
   *
   * @param chapterTitle The title for the new chapter
   * @param t Translation function
   */
  addChapterWithToast(chapterTitle: string, t: any): void {
    if (!bookStore.currentBook) return;

    bookStore.addChapter(chapterTitle);

    const toastData = t.raw('editor.toasts.chapterCreated') as { title: string; message: string };
    toastService.success(toastData.title, toastData.message);
  }

  /**
   * Delete a book and display a toast notification
   *
   * @param bookId The ID of the book to delete
   * @param t Translation function
   */
  deleteBookWithToast(bookId: string, t: any): void {
    const bookExists = bookStore.books.some(book => book.id === bookId);
    if (!bookExists) return;

    bookStore.deleteBook(bookId);

    const toastData = t.raw('editor.toasts.bookDeleted') as { title: string; message: string };
    toastService.success(toastData.title, toastData.message);
  }

  /**
   * Delete a chapter and display a toast notification
   *
   * @param chapterId The ID of the chapter to delete
   * @param t Translation function
   */
  deleteChapterWithToast(chapterId: string, t: any): void {
    if (!bookStore.currentBook) return;

    const chapterExists = bookStore.currentBook.chapters.some(chapter => chapter.id === chapterId);
    if (!chapterExists) return;

    bookStore.deleteChapter(chapterId);

    const toastData = t.raw('editor.toasts.chapterDeleted') as { title: string; message: string };
    toastService.success(toastData.title, toastData.message);
  }

  /**
   * Select a book and optionally open a chapter
   *
   * @param bookId The ID of the book to select
   * @param chapterId Optional ID of a chapter to select
   */
  selectBook(bookId: string, chapterId?: string): void {
    bookStore.selectBook(bookId);

    if (chapterId) {
      bookStore.selectChapter(chapterId);
    }
  }

  /**
   * Get the word count for a chapter
   *
   * @param chapter The chapter to count words for
   * @returns The word count
   */
  getChapterWordCount(chapter: Chapter): number {
    return chapterService.getWordCount(chapter);
  }

  /**
   * Get the word count status for a chapter
   *
   * @param chapter The chapter to get status for
   * @param defaultColor Default color if no target is set
   * @returns The status color
   */
  getChapterWordCountStatus(chapter: Chapter, defaultColor: string = 'inherit'): string {
    return chapterService.getWordCountStatusColor(chapter, defaultColor);
  }
}

// Export a singleton instance
export const bookOperationsService = new BookOperationsService();
