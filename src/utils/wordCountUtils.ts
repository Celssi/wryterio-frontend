/**
 * Utility functions for counting words in text and content
 */

/**
 * Counts the number of words in a given text
 *
 * @param text The text to count words in
 * @returns The number of words in the text
 */
export function countWords(text: string): number {
  if (!text) return 0;
  return text
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0).length;
}

/**
 * Count words in a chapter including all its subchapters
 *
 * @param content The chapter content
 * @param subchapters Optional array of subchapters
 * @returns The total word count including all subchapters
 */
export function countTotalWords(content: string = '', subchapters: any[] = []): number {
  const chapterWordCount = countWords(content);

  const subchapterWordCount = subchapters.reduce((total, subchapter) => {
    return (
      total +
      countWords(subchapter.content || '') +
      countTotalWords('', subchapter.subchapters || [])
    );
  }, 0);

  return chapterWordCount + subchapterWordCount;
}

/**
 * Normalizes a target word count to a number
 *
 * @param targetWordCount The target word count as number, string, or undefined
 * @returns The normalized target word count as a number or null if invalid
 */
export function normalizeTargetWordCount(
  targetWordCount: number | string | undefined | null
): number | null {
  if (!targetWordCount) return null;

  const targetCount =
    typeof targetWordCount === 'string' ? parseInt(targetWordCount, 10) : targetWordCount;

  if (isNaN(targetCount) || targetCount <= 0) return null;

  return targetCount;
}

/**
 * Count the total number of words in a book including all chapters and subchapters
 *
 * @param chapters Array of chapters in the book
 * @returns The total word count of the book
 */
export function countBookWords(chapters: any[] = []): number {
  return chapters.reduce((total, chapter) => {
    // Count words in chapter content
    const chapterWordCount = countWords(chapter.content || '');

    // Count words in subchapters (if any)
    const subchapterWordCount = chapter.subchapters ? countTotalWords('', chapter.subchapters) : 0;

    return total + chapterWordCount + subchapterWordCount;
  }, 0);
}
