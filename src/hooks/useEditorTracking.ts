'use client';

import { Book, Chapter } from '@/models';
import { loggingService } from '@/services';
import { useEffect } from 'react';

export const useEditorTracking = (
  books: Book[],
  currentBook: Book | null,
  currentChapter: Chapter | null,
  expandedBookIds: Record<string, boolean>
) => {
  // Track editor page load
  useEffect(() => {
    loggingService.trackUserFlow('/editor', {
      bookCount: books.length,
      hasCurrentBook: !!currentBook,
      hasCurrentChapter: !!currentChapter,
    });

    // Track initial state metrics
    if (books.length > 0) {
      loggingService.trackFeatureUsage('editor', 'page_loaded', {
        bookCount: books.length,
        chapterCount: books.reduce((count, book) => count + book.chapters.length, 0),
        expandedBookCount: Object.keys(expandedBookIds).filter(id => expandedBookIds[id]).length,
      });
    }
  }, [books, currentBook, currentChapter, expandedBookIds]);

  // Track changes to current book
  useEffect(() => {
    if (currentBook) {
      loggingService.trackFeatureUsage('editor', 'book_selected', {
        bookId: currentBook.id,
        bookTitle: currentBook.title,
        chapterCount: currentBook.chapters.length,
      });
    }
  }, [currentBook]);

  // Track changes to current chapter
  useEffect(() => {
    if (currentChapter) {
      loggingService.trackFeatureUsage('editor', 'chapter_selected', {
        chapterId: currentChapter.id,
        chapterTitle: currentChapter.title,
        hasParent: !!currentChapter.parentId,
      });
    }
  }, [currentChapter]);
};
