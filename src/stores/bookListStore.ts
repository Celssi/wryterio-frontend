import { bookOperationsService } from '@/services';
import { TranslationFunction } from '@/services/toastService';

import { bookStateStore } from './bookStateStore';
import { rootStore } from './rootStore';

class BookListStore {
  toggleBookExpand = (bookId: string) => {
    if (!rootStore.uiStateStore.isBookExpanded(bookId)) {
      const updatedExpandedState: Record<string, boolean> = {};

      bookStateStore.books.forEach(book => {
        updatedExpandedState[book.id] = false;
      });

      updatedExpandedState[bookId] = true;

      Object.entries(updatedExpandedState).forEach(([id, isExpanded]) => {
        rootStore.uiStateStore.setBookExpanded(id, isExpanded);
      });
    } else {
      rootStore.uiStateStore.setBookExpanded(bookId, false);
    }
  };

  switchBook = async (bookId: string) => {
    await bookOperationsService.selectBook(bookId);

    const updatedExpandedState: Record<string, boolean> = {};
    bookStateStore.books.forEach(book => {
      updatedExpandedState[book.id] = book.id === bookId;
    });

    Object.entries(updatedExpandedState).forEach(([id, isExpanded]) => {
      rootStore.uiStateStore.setBookExpanded(id, isExpanded);
    });

    rootStore.editorStateStore.setBookMetadataVisible(!bookStateStore.currentChapter);
    rootStore.editorStateStore.closeNavigationPanel();
  };

  switchChapter = async (chapterId: string) => {
    await bookStateStore.selectChapter(chapterId);
    rootStore.editorStateStore.closeNavigationPanel();
  };

  /** Opens a chapter from any book (used by chapter search results). */
  openChapterInBook = async (bookId: string, chapterId: string) => {
    if (bookStateStore.currentBook?.id !== bookId) {
      await this.switchBook(bookId);
    }
    await this.switchChapter(chapterId);
  };

  createChapter = async (bookId: string, t: TranslationFunction) => {
    if (bookStateStore.currentBook?.id !== bookId) {
      await bookStateStore.selectBook(bookId);
    }
    const chapterTitle = `${t('editor.newChapter')} ${bookStateStore.currentBook?.chapters.length ? bookStateStore.currentBook.chapters.length + 1 : 1}`;
    await bookOperationsService.addChapterWithToast(chapterTitle, t);
    rootStore.editorStateStore.closeNavigationPanel();
  };
}

export const bookListStore = new BookListStore();
