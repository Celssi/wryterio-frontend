import { Book, Chapter } from '@/models';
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
    };

    return {
      ...book,
      chapters: [...book.chapters, newChapter],
    };
  }

  /**
   * Update chapter content
   */
  updateChapterContent(book: Book, chapterId: string, content: string): Book {
    return {
      ...book,
      chapters: book.chapters.map(chapter =>
        chapter.id === chapterId ? { ...chapter, content } : chapter
      ),
    };
  }

  /**
   * Update chapter title
   */
  updateChapterTitle(book: Book, chapterId: string, title: string): Book {
    return {
      ...book,
      chapters: book.chapters.map(chapter =>
        chapter.id === chapterId ? { ...chapter, title } : chapter
      ),
    };
  }

  /**
   * Delete a chapter
   */
  deleteChapter(book: Book, chapterId: string): Book {
    return {
      ...book,
      chapters: book.chapters.filter(chapter => chapter.id !== chapterId),
    };
  }

  /**
   * Update book title
   */
  updateBookTitle(book: Book, title: string): Book {
    return {
      ...book,
      title,
    };
  }

  /**
   * Reorder chapters in a book
   */
  reorderChapters(book: Book, reorderedChapterIds: string[]): Book {
    // Create a map of chapters by ID for quick lookup
    const chaptersMap = book.chapters.reduce<Record<string, Chapter>>(
      (map, chapter) => {
        map[chapter.id] = chapter;
        return map;
      },
      {}
    );

    // Create a new array of chapters in the specified order
    const reorderedChapters = reorderedChapterIds
      .map(id => chaptersMap[id])
      .filter(Boolean); // Filter out any IDs that don't match existing chapters

    return {
      ...book,
      chapters: reorderedChapters,
    };
  }
}

// Create a singleton instance
export const bookService = new BookService();
