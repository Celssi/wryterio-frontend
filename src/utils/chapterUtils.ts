import { Book, Chapter } from '@/models';

/**
 * Chapter traversal and manipulation utilities
 *
 * This file contains reusable functions for traversing and manipulating
 * the chapter structure of books.
 */

/**
 * Recursively maps over chapters and applies a transformation function
 * when a chapter with the specified ID is found
 */
export function mapChapterById(
  chapter: Chapter,
  targetId: string,
  transformFn: (chapter: Chapter) => Chapter
): Chapter {
  if (chapter.id === targetId) {
    return transformFn(chapter);
  }

  if (chapter.subchapters && chapter.subchapters.length > 0) {
    return {
      ...chapter,
      subchapters: chapter.subchapters.map(subchapter =>
        mapChapterById(subchapter, targetId, transformFn)
      ),
    };
  }

  return chapter;
}

/**
 * Updates a book by applying a transformation to a specific chapter
 */
export function updateBookChapter(
  book: Book,
  chapterId: string,
  transformFn: (chapter: Chapter) => Chapter
): Book {
  return {
    ...book,
    chapters: book.chapters.map(chapter => mapChapterById(chapter, chapterId, transformFn)),
  };
}

/**
 * Recursively filters chapters to remove the chapter with the specified ID
 */
export function filterChaptersById(chapters: Chapter[], targetId: string): Chapter[] {
  const filtered = chapters.filter(chapter => {
    return chapter.id !== targetId;
  });

  return filtered.map(chapter => {
    if (chapter.subchapters && chapter.subchapters.length > 0) {
      const filteredSubchapters = filterChaptersById(chapter.subchapters, targetId);
      return {
        ...chapter,
        subchapters: filteredSubchapters,
      };
    }
    return chapter;
  });
}

/**
 * Reorders an array of chapters based on an array of IDs
 */
export function reorderChaptersById(chapters: Chapter[], orderedIds: string[]): Chapter[] {
  // Create a map for quick lookup
  const chaptersMap = chapters.reduce<Record<string, Chapter>>((map, chapter) => {
    map[chapter.id] = chapter;
    return map;
  }, {});

  // Create a new array in the specified order
  return orderedIds.map(id => chaptersMap[id]).filter(Boolean); // Filter out any invalid IDs
}
