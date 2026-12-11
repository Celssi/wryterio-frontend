import { Book, Chapter } from '@/models';
import { bookService } from '@/services';
import { debounceAsync } from '@/utils/debounce';
import { makeAutoObservable, runInAction } from 'mobx';

import { bookOperationsStore } from './bookOperationsStore';
import { bookStateStore } from './bookStateStore';
import { IChapterOperationsStore } from './types/chapterOperationsTypes';

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

/**
 * MobX store for managing chapter operations (CRUD)
 */
export class ChapterOperationsStore implements IChapterOperationsStore {
  // Save state tracking
  saveStatus: SaveStatus = 'saved';
  lastSaveTime: number | null = null;
  lastSaveError: Error | null = null;
  private pendingSavePromise: Promise<void> | null = null;
  private debouncedSave: ((chapterId: string, updatedBook: Book) => Promise<void>) | null = null;
  private readonly AUTOSAVE_DELAY = 2000; // 2 seconds debounce
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000; // 1 second between retries

  constructor() {
    makeAutoObservable(this);
    // Initialize debounced save function
    this.debouncedSave = debounceAsync(async (chapterId: string, updatedBook: Book) => {
      await this.performSave(chapterId, updatedBook);
    }, this.AUTOSAVE_DELAY);
  }

  /**
   * Perform the actual save operation with retry logic
   */
  private async performSave(chapterId: string, updatedBook: Book, retryCount = 0): Promise<void> {
    runInAction(() => {
      this.saveStatus = 'saving';
      this.lastSaveError = null;
    });

    try {
      await bookOperationsStore.saveToStorage();

      runInAction(() => {
        this.saveStatus = 'saved';
        this.lastSaveTime = Date.now();
        this.lastSaveError = null;
        this.pendingSavePromise = null;
      });
    } catch (error) {
      const saveError = error instanceof Error ? error : new Error('Unknown save error');

      // Retry on failure
      if (retryCount < this.MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY));
        return this.performSave(chapterId, updatedBook, retryCount + 1);
      }

      // Max retries reached, mark as error
      runInAction(() => {
        this.saveStatus = 'error';
        this.lastSaveError = saveError;
        this.pendingSavePromise = null;
      });

      console.error('Failed to save after retries:', saveError);
      throw saveError;
    }
  }

  /**
   * Reset save status (called when switching chapters)
   */
  resetSaveStatus() {
    runInAction(() => {
      this.saveStatus = 'saved';
      this.lastSaveError = null;
      this.pendingSavePromise = null;
    });
  }

  /**
   * Manual save - forces immediate save regardless of debounce
   */
  async manualSave(): Promise<void> {
    if (!bookStateStore.currentBook || !bookStateStore.currentChapter) {
      return;
    }

    const chapterId = bookStateStore.currentChapter.id;
    const updatedBook = bookStateStore.currentBook;

    // Cancel any pending debounced save
    if (this.pendingSavePromise) {
      // The debounced save will be cancelled when we call performSave directly
      this.pendingSavePromise = null;
    }

    await this.performSave(chapterId, updatedBook);
  }

  /**
   * Helper method to handle chapter updates with debounced autosave
   */
  private async handleChapterUpdate(chapterId: string, updatedBook: Book, immediate = false) {
    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;

      if (bookStateStore.currentChapter?.id === chapterId) {
        const updatedChapter = bookStateStore.findChapterInCurrentBook(chapterId);
        bookStateStore.currentChapter = updatedChapter;
        bookStateStore.updateOpenChapter(updatedChapter);
      }

      // Mark as unsaved if not saving immediately
      if (!immediate && this.saveStatus !== 'saving') {
        this.saveStatus = 'unsaved';
      }
    });

    if (immediate) {
      // For non-content updates (title, description, etc.), save immediately
      await this.performSave(chapterId, updatedBook);
    } else {
      // For content updates, use debounced save
      if (this.debouncedSave) {
        this.pendingSavePromise = this.debouncedSave(chapterId, updatedBook);
      }
    }
  }

  /**
   * Helper method to update the current book and save it to storage
   * @param updatedBook The updated book to save
   */
  private async updateAndSaveBook(updatedBook: Book): Promise<void> {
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
   * Duplicate a chapter: creates a copy right after the original and opens
   * the copy for editing. The original chapter is left unchanged.
   */
  async duplicateChapter(sourceChapterId: string): Promise<Chapter | null> {
    const sourceChapter = bookStateStore.currentBook?.chapters.find(
      chapter => chapter.id === sourceChapterId
    );
    if (!sourceChapter) return null;

    const updatedBook = bookService.duplicateChapter(bookStateStore.currentBook!, sourceChapterId);
    const sourceIndex = updatedBook.chapters.findIndex(chapter => chapter.id === sourceChapterId);
    const copyChapter = updatedBook.chapters[sourceIndex + 1] ?? null;

    runInAction(() => {
      bookStateStore.updateBookInState(updatedBook);
      bookStateStore.currentBook = updatedBook;
      bookStateStore.currentChapter = copyChapter;
      if (copyChapter && !bookStateStore.isChapterOpen(copyChapter.id)) {
        bookStateStore.openChapters = [...bookStateStore.openChapters, copyChapter];
      }
      if (copyChapter) {
        bookStateStore.lastActiveChapterByBookId[updatedBook.id] = copyChapter.id;
        bookStateStore.lastOpenChapterByBookId[updatedBook.id] = bookStateStore.openChapters.map(
          chapter => chapter.id
        );
      }
    });

    await bookOperationsStore.saveToStorage();
    return copyChapter;
  }

  /**
   * Update chapter content (uses debounced autosave)
   */
  async updateChapterContent(chapterId: string, content: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = bookService.updateChapterContent(
      bookStateStore.currentBook,
      chapterId,
      content
    );
    // Use debounced save for content updates
    await this.handleChapterUpdate(chapterId, updatedBook, false);
  }

  /**
   * Update chapter title (saves immediately)
   */
  async updateChapterTitle(chapterId: string, title: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = bookService.updateChapterTitle(
      bookStateStore.currentBook,
      chapterId,
      title
    );
    // Save immediately for metadata changes
    await this.handleChapterUpdate(chapterId, updatedBook, true);
  }

  /**
   * Update chapter target word count (saves immediately)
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

    // Save immediately for metadata changes
    await this.handleChapterUpdate(chapterId, updatedBook, true);
  }

  /**
   * Update chapter description (saves immediately)
   */
  async updateChapterDescription(chapterId: string, description: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = bookService.updateChapterDescription(
      bookStateStore.currentBook,
      chapterId,
      description
    );
    // Save immediately for metadata changes
    await this.handleChapterUpdate(chapterId, updatedBook, true);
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
}

// Create a singleton instance
export const chapterOperationsStore = new ChapterOperationsStore();
