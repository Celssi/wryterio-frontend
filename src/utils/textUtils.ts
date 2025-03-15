/**
 * Utility functions for text processing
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
 * Calculate the status color based on current word count compared to target word count
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count (string or number)
 * @param defaultColor The default color to return if no target is set or invalid
 * @returns A color value from the theme (green.500, yellow.500, red.500, or defaultColor)
 */
export function getWordCountStatusColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  defaultColor: string = 'inherit'
): string {
  if (!targetWordCount) return defaultColor;

  const targetCount =
    typeof targetWordCount === 'string' ? parseInt(targetWordCount, 10) : targetWordCount;

  if (isNaN(targetCount) || targetCount <= 0) return defaultColor;

  const percentDifference = Math.abs((currentWordCount - targetCount) / targetCount) * 100;

  if (percentDifference <= 10) {
    return 'green.500';
  } else if (percentDifference <= 20) {
    return 'yellow.500';
  } else {
    return 'red.500';
  }
}

/**
 * Get Chakra UI color for an item based on active state and word count status
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count (string or number)
 * @param isActive Whether the item is active/selected
 * @param isDarkMode Whether dark mode is active
 * @param hasContent Whether the item has content
 * @returns A Chakra UI color string
 */
export function getStatusColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  isActive: boolean,
  isDarkMode: boolean,
  hasContent: boolean = true
): string {
  // Default colors based on active state
  const defaultColor = isActive
    ? isDarkMode
      ? 'teal.200'
      : 'teal.600'
    : isDarkMode
      ? 'gray.400'
      : 'gray.500';

  // If no content or no target, return default color
  if (!hasContent || !targetWordCount) {
    return defaultColor;
  }

  // Get word count status color
  return getWordCountStatusColor(currentWordCount, targetWordCount, defaultColor);
}
