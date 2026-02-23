import { Book, Chapter } from '@/models';
import { filterChaptersById, reorderChaptersById, updateBookChapter } from '@/utils';
import { v4 as uuidv4 } from 'uuid';

/**
 * Service for handling book operations
 */
export class BookService {
  /**
   * Create a new book
   */
  createBook(title: string): Book {
    return {
      id: uuidv4(),
      title,
      chapters: [],
    };
  }

  /**
   * Create a new chapter in a book
   */
  createChapter(book: Book, title: string): Book {
    const newChapter: Chapter = {
      id: uuidv4(),
      title,
      content: '',
      subchapters: [],
    };

    return {
      ...book,
      chapters: [...book.chapters, newChapter],
    };
  }

  /**
   * Create a new subchapter within a chapter
   */
  createSubchapter(book: Book, parentChapterId: string, title: string): Book {
    const newSubchapter: Chapter = {
      id: uuidv4(),
      title,
      content: '',
      parentId: parentChapterId,
      subchapters: [],
    };

    return updateBookChapter(book, parentChapterId, chapter => ({
      ...chapter,
      subchapters: [...(chapter.subchapters || []), newSubchapter],
    }));
  }

  /**
   * Update chapter or subchapter content
   */
  updateChapterContent(book: Book, chapterId: string, content: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      content,
    }));
  }

  /**
   * Update chapter or subchapter title
   */
  updateChapterTitle(book: Book, chapterId: string, title: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      title,
    }));
  }

  /**
   * Update chapter or subchapter target word count
   */
  updateChapterTargetWordCount(book: Book, chapterId: string, targetWordCount: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      targetWordCount,
    }));
  }

  /**
   * Update chapter or subchapter description
   */
  updateChapterDescription(book: Book, chapterId: string, description: string): Book {
    return updateBookChapter(book, chapterId, chapter => ({
      ...chapter,
      description,
    }));
  }

  /**
   * Delete a chapter or subchapter
   */
  deleteChapter(book: Book, chapterId: string): Book {
    return {
      ...book,
      chapters: filterChaptersById(book.chapters, chapterId),
    };
  }

  /**
   * Reorder chapters in a book
   */
  reorderChapters(book: Book, reorderedChapterIds: string[]): Book {
    return {
      ...book,
      chapters: reorderChaptersById(book.chapters, reorderedChapterIds),
    };
  }

  /**
   * Reorder subchapters within a chapter
   */
  reorderSubchapters(book: Book, parentChapterId: string, reorderedSubchapterIds: string[]): Book {
    return updateBookChapter(book, parentChapterId, chapter => {
      if (chapter.subchapters) {
        return {
          ...chapter,
          subchapters: reorderChaptersById(chapter.subchapters, reorderedSubchapterIds),
        };
      }
      return chapter;
    });
  }
}

// Create a singleton instance
export const bookService = new BookService();
