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

    // Function to recursively find and update a chapter with a new subchapter
    const updateChapterWithSubchapter = (chapter: Chapter): Chapter => {
      if (chapter.id === parentChapterId) {
        return {
          ...chapter,
          subchapters: [...(chapter.subchapters || []), newSubchapter],
        };
      }

      if (chapter.subchapters && chapter.subchapters.length > 0) {
        return {
          ...chapter,
          subchapters: chapter.subchapters.map(updateChapterWithSubchapter),
        };
      }

      return chapter;
    };

    return {
      ...book,
      chapters: book.chapters.map(updateChapterWithSubchapter),
    };
  }

  /**
   * Update chapter or subchapter content
   */
  updateChapterContent(book: Book, chapterId: string, content: string): Book {
    // Function to recursively find and update the chapter/subchapter with matching ID
    const updateContentRecursive = (chapter: Chapter): Chapter => {
      if (chapter.id === chapterId) {
        return { ...chapter, content };
      }

      if (chapter.subchapters && chapter.subchapters.length > 0) {
        return {
          ...chapter,
          subchapters: chapter.subchapters.map(updateContentRecursive),
        };
      }

      return chapter;
    };

    return {
      ...book,
      chapters: book.chapters.map(updateContentRecursive),
    };
  }

  /**
   * Update chapter or subchapter title
   */
  updateChapterTitle(book: Book, chapterId: string, title: string): Book {
    // Function to recursively find and update the chapter/subchapter with matching ID
    const updateTitleRecursive = (chapter: Chapter): Chapter => {
      if (chapter.id === chapterId) {
        return { ...chapter, title };
      }

      if (chapter.subchapters && chapter.subchapters.length > 0) {
        return {
          ...chapter,
          subchapters: chapter.subchapters.map(updateTitleRecursive),
        };
      }

      return chapter;
    };

    return {
      ...book,
      chapters: book.chapters.map(updateTitleRecursive),
    };
  }

  /**
   * Update chapter or subchapter target word count
   */
  updateChapterTargetWordCount(book: Book, chapterId: string, targetWordCount: string): Book {
    // Function to recursively find and update the chapter/subchapter with matching ID
    const updateTargetWordCountRecursive = (chapter: Chapter): Chapter => {
      if (chapter.id === chapterId) {
        return { ...chapter, targetWordCount };
      }

      if (chapter.subchapters && chapter.subchapters.length > 0) {
        return {
          ...chapter,
          subchapters: chapter.subchapters.map(updateTargetWordCountRecursive),
        };
      }

      return chapter;
    };

    return {
      ...book,
      chapters: book.chapters.map(updateTargetWordCountRecursive),
    };
  }

  /**
   * Delete a chapter or subchapter
   */
  deleteChapter(book: Book, chapterId: string): Book {
    // Function to recursively filter out the chapter/subchapter with matching ID
    const filterChaptersRecursive = (chapters: Chapter[]): Chapter[] => {
      const filtered = chapters.filter(chapter => chapter.id !== chapterId);
      return filtered.map(chapter => {
        if (chapter.subchapters && chapter.subchapters.length > 0) {
          return {
            ...chapter,
            subchapters: filterChaptersRecursive(chapter.subchapters),
          };
        }
        return chapter;
      });
    };

    return {
      ...book,
      chapters: filterChaptersRecursive(book.chapters),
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
    const chaptersMap = book.chapters.reduce<Record<string, Chapter>>((map, chapter) => {
      map[chapter.id] = chapter;
      return map;
    }, {});

    // Create a new array of chapters in the specified order
    const reorderedChapters = reorderedChapterIds.map(id => chaptersMap[id]).filter(Boolean); // Filter out any IDs that don't match existing chapters

    return {
      ...book,
      chapters: reorderedChapters,
    };
  }

  /**
   * Reorder subchapters within a chapter
   */
  reorderSubchapters(book: Book, parentChapterId: string, reorderedSubchapterIds: string[]): Book {
    // Function to recursively find and update the chapter with reordered subchapters
    const updateChapterWithReorderedSubchapters = (chapter: Chapter): Chapter => {
      if (chapter.id === parentChapterId && chapter.subchapters) {
        // Create a map of subchapters by ID for quick lookup
        const subchaptersMap = chapter.subchapters.reduce<Record<string, Chapter>>(
          (map, subchapter) => {
            map[subchapter.id] = subchapter;
            return map;
          },
          {}
        );

        // Create a new array of subchapters in the specified order
        const reorderedSubchapters = reorderedSubchapterIds
          .map(id => subchaptersMap[id])
          .filter(Boolean);

        return {
          ...chapter,
          subchapters: reorderedSubchapters,
        };
      }

      if (chapter.subchapters && chapter.subchapters.length > 0) {
        return {
          ...chapter,
          subchapters: chapter.subchapters.map(updateChapterWithReorderedSubchapters),
        };
      }

      return chapter;
    };

    return {
      ...book,
      chapters: book.chapters.map(updateChapterWithReorderedSubchapters),
    };
  }

  /**
   * Find a chapter or subchapter by ID
   */
  findChapterById(book: Book, chapterId: string): Chapter | null {
    // Function to recursively find a chapter or subchapter by ID
    const findRecursive = (chapters: Chapter[]): Chapter | null => {
      for (const chapter of chapters) {
        if (chapter.id === chapterId) {
          return chapter;
        }

        if (chapter.subchapters && chapter.subchapters.length > 0) {
          const found = findRecursive(chapter.subchapters);
          if (found) {
            return found;
          }
        }
      }

      return null;
    };

    return findRecursive(book.chapters);
  }
}

// Create a singleton instance
export const bookService = new BookService();
