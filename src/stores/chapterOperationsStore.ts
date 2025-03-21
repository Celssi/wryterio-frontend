import { Chapter } from '@/models';
import { bookService } from '@/services';
import { makeAutoObservable, runInAction } from 'mobx';

import { bookOperationsStore } from './bookOperationsStore';
import { bookStateStore } from './bookStateStore';
import { IChapterOperationsStore } from './types/chapterOperationsTypes';

/**
 * MobX store for managing chapter operations (CRUD)
 */
export class ChapterOperationsStore implements IChapterOperationsStore {
  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Helper method to handle chapter updates
   */
  private async handleChapterUpdate(chapterId: string, updatedBook: any) {
    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;

      if (bookStateStore.currentChapter?.id === chapterId) {
        const updatedChapter = bookStateStore.findChapterOrSubchapterById(chapterId);
        bookStateStore.currentChapter = updatedChapter;
        bookStateStore.updateOpenChapter(updatedChapter);
      }
    });

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Helper method to update the current book and save it to storage
   * @param updatedBook The updated book to save
   */
  private async updateAndSaveBook(updatedBook: any): Promise<void> {
    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;
    });

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Create a new chapter
   */
  async createChapter(title: string): Promise<Chapter> {
    // This method is an alias for addChapter to match the IBookStore interface
    const newChapter = await this.addChapter(title);
    if (!newChapter) {
      throw new Error('Could not create chapter - no book selected');
    }
    return newChapter;
  }

  /**
   * Add a new chapter to the current book
   */
  async addChapter(title: string) {
    if (!bookStateStore.currentBook) return null;

    // Use the bookService to create a chapter
    const updatedBook = bookService.createChapter(bookStateStore.currentBook, title);
    const newChapter = updatedBook.chapters[updatedBook.chapters.length - 1];

    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;
      bookStateStore.currentChapter = newChapter;
      bookStateStore.openChapters = [...bookStateStore.openChapters, newChapter];
    });

    await bookOperationsStore.saveToStorage();
    return newChapter;
  }

  /**
   * Update chapter content
   */
  async updateChapterContent(chapterId: string, content: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = bookService.updateChapterContent(
      bookStateStore.currentBook,
      chapterId,
      content
    );
    await this.handleChapterUpdate(chapterId, updatedBook);
  }

  /**
   * Update chapter title
   */
  async updateChapterTitle(chapterId: string, title: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = bookService.updateChapterTitle(
      bookStateStore.currentBook,
      chapterId,
      title
    );
    await this.handleChapterUpdate(chapterId, updatedBook);
  }

  /**
   * Update chapter target word count
   */
  async updateChapterTargetWordCount(chapterId: string, targetWordCount: string) {
    if (!bookStateStore.currentBook) return;

    // Sanity check - validate that targetWordCount is a number
    const targetWordCountNum = Number(targetWordCount);
    if (isNaN(targetWordCountNum) && targetWordCount !== '') {
      return;
    }

    // Update the chapter with the new target word count (using bookService)
    const updatedBook = bookService.updateChapterTargetWordCount(
      bookStateStore.currentBook,
      chapterId,
      targetWordCount
    );

    await this.handleChapterUpdate(chapterId, updatedBook);
  }

  /**
   * Delete a chapter
   * @param chapterId The ID of the chapter to delete
   * @param fromDangerMode Optional flag to indicate if deletion is from danger mode (bypasses single chapter check)
   */
  async deleteChapter(chapterId: string, fromDangerMode: boolean = false) {
    if (!bookStateStore.currentBook) {
      return;
    }

    // Cannot delete if it's the only chapter, unless this is a danger mode deletion
    if (bookStateStore.currentBook.chapters.length <= 1 && !fromDangerMode) {
      return;
    }

    const updatedBook = bookService.deleteChapter(bookStateStore.currentBook, chapterId);
    const chapterIndex = bookStateStore.currentBook.chapters.findIndex(c => c.id === chapterId);

    // Determine the new current chapter after deletion
    let newCurrentChapter: Chapter | null = null;

    // If we're deleting the current chapter, select a new one
    if (bookStateStore.currentChapter?.id === chapterId) {
      // Try to select the chapter after the deleted one, or before if it was the last
      newCurrentChapter =
        updatedBook.chapters[chapterIndex] || updatedBook.chapters[chapterIndex - 1] || null;
    } else {
      // Keep the current chapter selected
      newCurrentChapter = bookStateStore.currentChapter;
    }

    runInAction(() => {
      // Update the books array
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;
      bookStateStore.currentChapter = newCurrentChapter;

      // Remove the deleted chapter from open chapters
      bookStateStore.openChapters = bookStateStore.openChapters.filter(c => c.id !== chapterId);

      // If no chapters are open, but we have a current chapter, open it
      if (bookStateStore.openChapters.length === 0 && newCurrentChapter) {
        bookStateStore.openChapters = [newCurrentChapter];
      }

      // Update the list of open chapters for this book
      if (bookStateStore.currentBook) {
        bookStateStore.lastOpenChapterByBookId[bookStateStore.currentBook.id] =
          bookStateStore.openChapters.map(c => c.id);

        // Update last active chapter if needed
        if (
          bookStateStore.lastActiveChapterByBookId[bookStateStore.currentBook.id] === chapterId &&
          newCurrentChapter
        ) {
          bookStateStore.lastActiveChapterByBookId[bookStateStore.currentBook.id] =
            newCurrentChapter.id;
        }
      }
    });

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Reorder chapters
   */
  async reorderChapters(reorderedChapterIds: string[]) {
    if (!bookStateStore.currentBook) return;

    // Ensure all chapters are accounted for
    if (reorderedChapterIds.length !== bookStateStore.currentBook.chapters.length) {
      console.error('Reorder operation has a different number of chapters');
      return;
    }

    const updatedBook = bookService.reorderChapters(
      bookStateStore.currentBook,
      reorderedChapterIds
    );
    await this.updateAndSaveBook(updatedBook);
  }

  /**
   * Add a new subchapter to the specified parent chapter
   */
  async createSubchapter(parentChapterId: string, title: string): Promise<Chapter | null> {
    if (!bookStateStore.currentBook) return null;

    // Find parent chapter
    const parentChapter = bookStateStore.findChapterOrSubchapterById(parentChapterId);
    if (!parentChapter) return null;

    // Use the bookService to create a subchapter
    const updatedBook = bookService.createSubchapter(
      bookStateStore.currentBook,
      parentChapterId,
      title
    );

    // Find the newly created subchapter (last subchapter of the parent)
    const newSubchapter = this.getLastSubchapter(updatedBook, parentChapterId);
    if (!newSubchapter) return null;

    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;
      bookStateStore.currentChapter = newSubchapter;
      bookStateStore.openChapters = [...bookStateStore.openChapters, newSubchapter];
    });

    await bookOperationsStore.saveToStorage();
    return newSubchapter;
  }

  /**
   * Helper method to get the last subchapter of a parent chapter
   */
  private getLastSubchapter(book: any, parentChapterId: string): Chapter | null {
    const findParentWithSubchapters = (chapters: Chapter[]): Chapter | null => {
      for (const chapter of chapters) {
        if (
          chapter.id === parentChapterId &&
          chapter.subchapters &&
          chapter.subchapters.length > 0
        ) {
          return chapter;
        }

        if (chapter.subchapters && chapter.subchapters.length > 0) {
          const found = findParentWithSubchapters(chapter.subchapters);
          if (found) return found;
        }
      }
      return null;
    };

    const parent = findParentWithSubchapters(book.chapters);
    if (!parent || !parent.subchapters || parent.subchapters.length === 0) return null;

    return parent.subchapters[parent.subchapters.length - 1];
  }

  /**
   * Delete a subchapter
   * @param subchapterId The ID of the subchapter to delete
   */
  async deleteSubchapter(subchapterId: string): Promise<void> {
    if (!bookStateStore.currentBook) return;

    // Check if the subchapter to delete is currently open or selected
    const isOpen = bookStateStore.isChapterOpen(subchapterId);
    const isSelected = bookStateStore.currentChapter?.id === subchapterId;

    // Use the bookService to delete the subchapter
    const updatedBook = bookService.deleteChapter(bookStateStore.currentBook, subchapterId);

    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;

      // Update the openChapters list if necessary
      if (isOpen) {
        bookStateStore.openChapters = bookStateStore.openChapters.filter(
          chapter => chapter.id !== subchapterId
        );
      }

      // Update the currentChapter if necessary
      if (isSelected && bookStateStore.openChapters.length > 0) {
        bookStateStore.currentChapter = bookStateStore.openChapters[0];
      } else if (isSelected) {
        bookStateStore.currentChapter = null;
      }
    });

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Update subchapter content
   */
  async updateSubchapterContent(subchapterId: string, content: string): Promise<void> {
    // This can use the same method as updating a chapter
    await this.updateChapterContent(subchapterId, content);
  }

  /**
   * Update subchapter title
   */
  async updateSubchapterTitle(subchapterId: string, title: string): Promise<void> {
    // This can use the same method as updating a chapter title
    await this.updateChapterTitle(subchapterId, title);
  }

  /**
   * Update subchapter target word count
   */
  async updateSubchapterTargetWordCount(
    subchapterId: string,
    targetWordCount: string
  ): Promise<void> {
    // This can use the same method as updating a chapter target word count
    await this.updateChapterTargetWordCount(subchapterId, targetWordCount);
  }

  /**
   * Reorder subchapters
   */
  async reorderSubchapters(
    parentChapterId: string,
    reorderedSubchapterIds: string[]
  ): Promise<void> {
    if (!bookStateStore.currentBook) return;

    const updatedBook = bookService.reorderSubchapters(
      bookStateStore.currentBook,
      parentChapterId,
      reorderedSubchapterIds
    );

    await this.updateAndSaveBook(updatedBook);
  }
}

// Create a singleton instance
export const chapterOperationsStore = new ChapterOperationsStore();
