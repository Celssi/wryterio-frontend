import { Book, Chapter } from '@/models';

/**
 * Recursively finds a chapter by ID in a nested chapter structure
 *
 * @param chapters Array of chapters to search
 * @param chapterId ID of the chapter to find
 * @returns The found chapter or null
 */
export function findChapterRecursive(chapters: Chapter[], chapterId: string): Chapter | null {
  for (const chapter of chapters) {
    if (chapter.id === chapterId) {
      return chapter;
    }

    if (chapter.subchapters && chapter.subchapters.length > 0) {
      const found = findChapterRecursive(chapter.subchapters, chapterId);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Finds a chapter by ID within a specific book
 *
 * @param book The book to search in
 * @param chapterId ID of the chapter to find
 * @returns The found chapter or null
 */
export function findChapterInBook(book: Book, chapterId: string): Chapter | null {
  return findChapterRecursive(book.chapters, chapterId);
}

/**
 * Finds a chapter and its parent book by chapter ID
 *
 * @param books Array of books to search
 * @param chapterId ID of the chapter to find
 * @returns Object with book and chapter, or undefined if not found
 */
export function findChapterWithBook(
  books: Book[],
  chapterId: string
): { book: Book; chapter: Chapter } | undefined {
  for (const book of books) {
    const chapter = findChapterRecursive(book.chapters, chapterId);
    if (chapter) {
      return { book, chapter };
    }
  }
  return undefined;
}

/**
 * Finds all parent chapters leading to a specific chapter
 *
 * @param chapters Array of chapters to search
 * @param chapterId ID of the target chapter
 * @param parents Accumulator for parent chapters
 * @returns Array of parent chapters from root to target (excluding target)
 */
export function findChapterParents(
  chapters: Chapter[],
  chapterId: string,
  parents: Chapter[] = []
): Chapter[] | null {
  for (const chapter of chapters) {
    if (chapter.id === chapterId) {
      return parents;
    }

    if (chapter.subchapters && chapter.subchapters.length > 0) {
      const found = findChapterParents(chapter.subchapters, chapterId, [...parents, chapter]);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Traverses all chapters and subchapters, applying a callback to each
 *
 * @param chapters Array of chapters to traverse
 * @param callback Function to call for each chapter
 */
export function traverseChapters(
  chapters: Chapter[],
  callback: (chapter: Chapter, level: number) => void,
  level: number = 0
): void {
  for (const chapter of chapters) {
    callback(chapter, level);

    if (chapter.subchapters && chapter.subchapters.length > 0) {
      traverseChapters(chapter.subchapters, callback, level + 1);
    }
  }
}

/**
 * Counts total number of chapters including subchapters
 *
 * @param chapters Array of chapters to count
 * @returns Total number of chapters
 */
export function countChapters(chapters: Chapter[]): number {
  let count = 0;
  traverseChapters(chapters, () => count++);
  return count;
}

/**
 * Gets the depth of the deepest subchapter
 *
 * @param chapters Array of chapters to analyze
 * @returns Maximum depth of chapter nesting
 */
export function getMaxChapterDepth(chapters: Chapter[]): number {
  let maxDepth = 0;
  traverseChapters(chapters, (_, level) => {
    maxDepth = Math.max(maxDepth, level);
  });
  return maxDepth + 1; // +1 because level is 0-indexed
}
