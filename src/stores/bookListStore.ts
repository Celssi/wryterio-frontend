import { bookOperationsService, dialogService } from '@/services';
import { TranslationFunction } from '@/services/toastService';

import { bookStateStore, chapterOperationsStore, rootStore } from './index';

export class BookListStore {
  // Toggle book expansion
  toggleBookExpand = (bookId: string) => {
    // Close all other books when expanding a book
    if (!rootStore.uiStateStore.isBookExpanded(bookId)) {
      // Create new object with all books collapsed
      const updatedExpandedState: Record<string, boolean> = {};

      // Set all books to collapsed
      bookStateStore.books.forEach(book => {
        updatedExpandedState[book.id] = false;
      });

      // Set the clicked book to expanded
      updatedExpandedState[bookId] = true;

      // Update all book states at once
      Object.entries(updatedExpandedState).forEach(([id, isExpanded]) => {
        rootStore.uiStateStore.setBookExpanded(id, isExpanded);
      });
    } else {
      // If the book is already expanded, just collapse it
      rootStore.uiStateStore.setBookExpanded(bookId, false);
    }
  };

  // Switch book
  switchBook = async (bookId: string) => {
    await bookOperationsService.selectBook(bookId);

    // When switching books, expand only the selected book and collapse others
    const updatedExpandedState: Record<string, boolean> = {};
    bookStateStore.books.forEach(book => {
      updatedExpandedState[book.id] = book.id === bookId;
    });

    Object.entries(updatedExpandedState).forEach(([id, isExpanded]) => {
      rootStore.uiStateStore.setBookExpanded(id, isExpanded);
    });
  };

  // Switch chapter
  switchChapter = async (chapterId: string) => {
    await bookStateStore.selectChapter(chapterId);
    rootStore.editorStateStore.closeSidebarOnMobile();
  };

  // Create chapter
  createChapter = async (bookId: string, t: TranslationFunction) => {
    if (bookStateStore.currentBook?.id !== bookId) {
      await bookStateStore.selectBook(bookId);
    }
    const chapterTitle = `${t('editor.newChapter')} ${bookStateStore.currentBook?.chapters.length ? bookStateStore.currentBook.chapters.length + 1 : 1}`;
    await bookOperationsService.addChapterWithToast(chapterTitle, t);
    rootStore.editorStateStore.closeSidebarOnMobile();
  };

  // Create subchapter
  createSubchapter = async (parentChapterId: string, t: TranslationFunction) => {
    const parent = bookStateStore.findChapterOrSubchapterById(parentChapterId);
    const parentTitle = parent ? parent.title : '';
    const subchapterCount = parent?.subchapters?.length || 0;
    const subchapterTitle = `${parentTitle} - ${t('editor.subchapter')} ${subchapterCount + 1}`;
    await chapterOperationsStore.createSubchapter(parentChapterId, subchapterTitle);
    rootStore.editorStateStore.closeSidebarOnMobile();
  };

  // Delete subchapter
  deleteSubchapter = async (subchapterId: string) => {
    const subchapter = bookStateStore.findChapterOrSubchapterById(subchapterId);
    if (subchapter) {
      dialogService.openDialog('deleteSubchapter', subchapter);
    }
  };

  // Reorder subchapters
  reorderSubchapters = async (parentChapterId: string, reorderedIds: string[]) => {
    await chapterOperationsStore.reorderSubchapters(parentChapterId, reorderedIds);
  };
}

export const bookListStore = new BookListStore();
