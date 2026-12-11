import { Book, Chapter } from '@/models';
import {
  filterChaptersById,
  insertCopyAfter,
  reorderChaptersById,
  updateBookChapter,
} from '@/utils';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service for handling book operations
 */
class BookService {
  createBook(title: string): Book {
    return {
      id: uuidv4(),
      title,
      chapters: [],
    };
  }

  createChapter(book: Book, title: string, content = ''): Book {
    const newChapter: Chapter = {
      id: uuidv4(),
      title,
      content,
    };

    return {
      ...book,
      chapters: [...book.chapters, newChapter],
    };
  }

  insertChapter(book: Book, chapter: Chapter, index: number): Book {
    const chapters = [...book.chapters];
    const safeIndex = Math.max(0, Math.min(index, chapters.length));
    chapters.splice(safeIndex, 0, chapter);
    return { ...book, chapters };
  }

  replaceBook(book: Book, updatedBook: Book): Book {
    return { ...updatedBook, id: book.id };
  }

  updateChapterContent(book: Book, chapterId: string, content: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      content,
    }));
  }

  updateChapterTitle(book: Book, chapterId: string, title: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      title,
    }));
  }

  updateChapterTargetWordCount(book: Book, chapterId: string, targetWordCount: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      targetWordCount,
    }));
  }

  updateChapterDescription(book: Book, chapterId: string, description: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      description,
    }));
  }

  deleteChapter(book: Book, chapterId: string): Book {
    return {
      ...book,
      chapters: filterChaptersById(book.chapters, chapterId),
    };
  }

  /**
   * Creates a copy of a chapter right after the original. The copy gets a new
   * id and the title "Kopio: " + original title; content, description and
   * target word count are preserved. The original chapter is left unchanged.
   */
  duplicateChapter(book: Book, sourceChapterId: string): Book {
    return {
      ...book,
      chapters: insertCopyAfter(book.chapters, sourceChapterId),
    };
  }

  reorderChapters(book: Book, reorderedChapterIds: string[]): Book {
    return {
      ...book,
      chapters: reorderChaptersById(book.chapters, reorderedChapterIds),
    };
  }
}

export const bookService = new BookService();
