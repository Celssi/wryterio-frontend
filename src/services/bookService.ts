import { Book, Chapter } from '@/models';
import { filterChaptersById, reorderChaptersById, updateBookChapter } from '@/utils';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service for handling book operations
 */
export class BookService {
  createBook(title: string): Book {
    return {
      id: uuidv4(),
      title,
      chapters: [],
    };
  }

  createChapter(book: Book, title: string): Book {
    const newChapter: Chapter = {
      id: uuidv4(),
      title,
      content: '',
    };

    return {
      ...book,
      chapters: [...book.chapters, newChapter],
    };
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

  reorderChapters(book: Book, reorderedChapterIds: string[]): Book {
    return {
      ...book,
      chapters: reorderChaptersById(book.chapters, reorderedChapterIds),
    };
  }
}

export const bookService = new BookService();
