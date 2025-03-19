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
 * Count words in an entire book structure
 * 
 * @param chapters Array of chapters in the book
 * @returns The total word count for the entire book
 */
export function countBookWords(chapters: any[] = []): number {
  return chapters.reduce((total, chapter) => {
    return (
      total +
      countWords(chapter.content || '') +
      countTotalWords('', chapter.subchapters || [])
    );
  }, 0);
}

/**
 * Normalizes a target word count to a number
 *
 * @param targetWordCount The target word count (string or number)
 * @returns The normalized target word count as a number or null if invalid
 */
export function normalizeTargetWordCount(
  targetWordCount: number | string | undefined | null
): number | null {
  if (targetWordCount === undefined || targetWordCount === null) return null;

  // If it's already a number, return it
  if (typeof targetWordCount === 'number') {
    return targetWordCount > 0 ? targetWordCount : null;
  }

  // If it's a string, try to parse it
  if (typeof targetWordCount === 'string') {
    const parsed = parseInt(targetWordCount, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
}

/**
 * Calculate the completion percentage of a word count compared to a target
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count
 * @returns The completion percentage (0-100) or null if no valid target
 */
export function calculateCompletionPercentage(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null
): number | null {
  const targetCount = normalizeTargetWordCount(targetWordCount);
  if (targetCount === null || targetCount === 0) return null;

  return Math.round((currentWordCount / targetCount) * 100);
}

/**
 * Format a word count for display
 *
 * @param wordCount The word count to format
 * @returns The formatted word count (e.g. "1,234")
 */
export function formatWordCount(wordCount: number): string {
  return wordCount.toLocaleString();
}
