import { Book, Chapter } from '@/models';
import { auth, bookService, firestoreService } from '@/services';
import {
  getImportChangeEdits,
  ImportChange,
  ImportChangeDecision,
  ImportReviewEdits,
  parseChapterAddMarkdown,
} from '@/services/importDiffService';
import { markdownToHtml } from '@/utils/markdownToHtml';
import { makeAutoObservable, runInAction } from 'mobx';
import { v4 as uuidv4 } from 'uuid';

import { bookStateStore } from './bookStateStore';
import { IBookOperationsStore } from './types/bookOperationsTypes';

/**
 * MobX store for managing book operations (CRUD)
 */
export class BookOperationsStore implements IBookOperationsStore {
  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Save books to Firestore
   */
  async saveToStorage() {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        await firestoreService.saveBooks(currentUser.uid, bookStateStore.books);

        // Save current state (current book, chapter, open chapters)
        await bookStateStore.saveState();
      }
    } catch (error) {
      console.error('Error saving books:', error);
    }
  }

  /**
   * Create a new book
   */
  async createBook(title: string) {
    const newBook = bookService.createBook(title);

    runInAction(() => {
      bookStateStore.books.push(newBook);
      bookStateStore.currentBook = newBook;
      bookStateStore.currentChapter = null;
      bookStateStore.openChapters = [];
    });

    await this.saveToStorage();
    return newBook;
  }

  /**
   * Import an existing book (e.g., from markdown)
   */
  async importBook(book: Book) {
    runInAction(() => {
      bookStateStore.books.push(book);
      bookStateStore.currentBook = book;
      bookStateStore.currentChapter = book.chapters[0] || null;
      bookStateStore.openChapters = book.chapters[0] ? [book.chapters[0]] : [];
    });

    await this.saveToStorage();
    return book;
  }

  async applyImportChanges(
    changes: ImportChange[],
    decisions: Record<string, ImportChangeDecision>,
    _importedBook: Book,
    edits: ImportReviewEdits = {}
  ) {
    if (!bookStateStore.currentBook) return;

    let updatedBook = { ...bookStateStore.currentBook };
    const acceptedChanges = changes.filter(change => decisions[change.id] === 'accept');
    const rejectedChanges = changes.filter(change => decisions[change.id] === 'reject');

    const applyBookField = (field: 'title' | 'author' | 'description', value: string) => {
      updatedBook = { ...updatedBook, [field]: value };
    };

    for (const change of acceptedChanges) {
      if (
        change.type === 'book-title' ||
        change.type === 'book-author' ||
        change.type === 'book-description'
      ) {
        const { imported } = getImportChangeEdits(change, edits);
        const field =
          change.type === 'book-title'
            ? 'title'
            : change.type === 'book-author'
              ? 'author'
              : 'description';
        applyBookField(field, imported);
      }
    }

    const removeChanges = acceptedChanges
      .filter(change => change.type === 'chapter-remove' && change.chapterId)
      .toSorted((a, b) => {
        const indexA = updatedBook.chapters.findIndex(chapter => chapter.id === a.chapterId);
        const indexB = updatedBook.chapters.findIndex(chapter => chapter.id === b.chapterId);
        return indexB - indexA;
      });

    for (const change of removeChanges) {
      if (change.chapterId && updatedBook.chapters.length > 1) {
        updatedBook = bookService.deleteChapter(updatedBook, change.chapterId);
      }
    }

    for (const change of acceptedChanges) {
      if (change.type === 'chapter-title' && change.chapterId) {
        const { imported } = getImportChangeEdits(change, edits);
        updatedBook = bookService.updateChapterTitle(updatedBook, change.chapterId, imported);
      }

      if (change.type === 'chapter-content' && change.chapterId) {
        const { imported } = getImportChangeEdits(change, edits);
        updatedBook = bookService.updateChapterContent(
          updatedBook,
          change.chapterId,
          await markdownToHtml(imported)
        );
      }
    }

    const addChanges = acceptedChanges
      .filter(change => change.type === 'chapter-add')
      .toSorted(
        (a, b) =>
          (a.insertAtIndex ?? updatedBook.chapters.length) -
          (b.insertAtIndex ?? updatedBook.chapters.length)
      );

    for (const change of addChanges) {
      const { imported } = getImportChangeEdits(change, edits);
      const { title, contentMarkdown } = parseChapterAddMarkdown(imported);

      const newChapter = {
        id: uuidv4(),
        title,
        content: await markdownToHtml(contentMarkdown),
      };

      updatedBook = bookService.insertChapter(
        updatedBook,
        newChapter,
        change.insertAtIndex ?? updatedBook.chapters.length
      );
    }

    for (const change of rejectedChanges) {
      const { current } = getImportChangeEdits(change, edits);
      if (current === change.oldValue) continue;

      if (
        change.type === 'book-title' ||
        change.type === 'book-author' ||
        change.type === 'book-description'
      ) {
        const field =
          change.type === 'book-title'
            ? 'title'
            : change.type === 'book-author'
              ? 'author'
              : 'description';
        applyBookField(field, current);
      }

      if (change.type === 'chapter-title' && change.chapterId) {
        updatedBook = bookService.updateChapterTitle(updatedBook, change.chapterId, current);
      }

      if (change.type === 'chapter-content' && change.chapterId) {
        updatedBook = bookService.updateChapterContent(
          updatedBook,
          change.chapterId,
          await markdownToHtml(current)
        );
      }

      if (change.type === 'chapter-remove' && change.chapterId) {
        const { title, contentMarkdown } = parseChapterAddMarkdown(current);
        updatedBook = bookService.updateChapterTitle(updatedBook, change.chapterId, title);
        updatedBook = bookService.updateChapterContent(
          updatedBook,
          change.chapterId,
          await markdownToHtml(contentMarkdown)
        );
      }
    }

    const removedChapterIds = new Set(
      removeChanges.map(change => change.chapterId).filter((id): id is string => Boolean(id))
    );

    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;

      const refreshedOpenChapters = bookStateStore.openChapters
        .filter(chapter => !removedChapterIds.has(chapter.id))
        .map(chapter => updatedBook.chapters.find(updated => updated.id === chapter.id))
        .filter((chapter): chapter is Chapter => Boolean(chapter));

      if (bookStateStore.currentChapter) {
        const stillExists = updatedBook.chapters.some(
          chapter => chapter.id === bookStateStore.currentChapter?.id
        );
        if (!stillExists) {
          bookStateStore.currentChapter = updatedBook.chapters[0] || null;
          bookStateStore.openChapters = bookStateStore.currentChapter
            ? [bookStateStore.currentChapter]
            : [];
        } else {
          const refreshedChapter = updatedBook.chapters.find(
            chapter => chapter.id === bookStateStore.currentChapter?.id
          );
          bookStateStore.currentChapter = refreshedChapter ?? null;
          bookStateStore.openChapters = refreshedOpenChapters;
        }
      } else if (updatedBook.chapters[0]) {
        bookStateStore.currentChapter = updatedBook.chapters[0];
        bookStateStore.openChapters =
          refreshedOpenChapters.length > 0 ? refreshedOpenChapters : [updatedBook.chapters[0]];
      } else {
        bookStateStore.openChapters = refreshedOpenChapters;
      }
    });

    await this.saveToStorage();
    return updatedBook;
  }

  /**
   * Delete the current book
   */
  async deleteBook(bookId: string) {
    const bookIndex = bookStateStore.books.findIndex(b => b.id === bookId);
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

    const updatedBooks = bookStateStore.books.filter(b => b.id !== bookId);

    runInAction(() => {
      bookStateStore.books = updatedBooks;

      // If we deleted the current book, select a new one
      if (bookStateStore.currentBook?.id === bookId) {
        // Try to select the book after the deleted one, or before if it was the last
        const newCurrentBook = updatedBooks[bookIndex] || updatedBooks[bookIndex - 1] || null;
        bookStateStore.currentBook = newCurrentBook;

        if (newCurrentBook) {
          // Set the first chapter as current
          bookStateStore.currentChapter = newCurrentBook.chapters[0] || null;
          bookStateStore.openChapters = bookStateStore.currentChapter
            ? [bookStateStore.currentChapter]
            : [];
        } else {
          bookStateStore.currentChapter = null;
          bookStateStore.openChapters = [];
        }
      }
    });

    await this.saveToStorage();
  }

  /**
   * Update the title of the current book
   */
  async updateBookTitle(title: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, title };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the author of the current book
   */
  async updateBookAuthor(author: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, author };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the description of the current book
   */
  async updateBookDescription(description: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, description };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the target word count of the current book
   */
  async updateBookTargetWordCount(targetWordCount: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = { ...bookStateStore.currentBook, targetWordCount };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the cover image URL of the current book
   */
  async updateBookCoverImageUrl(coverImageUrl: string | null) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      coverImageUrl: coverImageUrl ?? undefined,
    };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the dedication of the current book
   */
  async updateBookDedication(dedication: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      dedication: dedication || undefined,
    };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }

  /**
   * Update the publishing language of the current book
   */
  async updateBookLang(lang: 'fi' | 'en' | '') {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      lang: lang || undefined,
    };
    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await this.saveToStorage();
  }
}

// Create a singleton instance
export const bookOperationsStore = new BookOperationsStore();
