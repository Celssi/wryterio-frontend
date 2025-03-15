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
  // Count words in the current chapter
  const chapterWordCount = countWords(content);
  
  // Count words in all subchapters
  const subchapterWordCount = subchapters.reduce((total, subchapter) => {
    // Recursively count words in nested subchapters
    return total + countWords(subchapter.content || '') + 
      countTotalWords('', subchapter.subchapters || []);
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
  // Return default color if no target is set
  if (!targetWordCount) return defaultColor;

  // Convert target to number if it's a string
  const targetCount =
    typeof targetWordCount === 'string' ? parseInt(targetWordCount, 10) : targetWordCount;

  // Return default if target is not a valid number
  if (isNaN(targetCount) || targetCount <= 0) return defaultColor;

  // Calculate percentage difference
  const percentDifference = Math.abs((currentWordCount - targetCount) / targetCount) * 100;

  // Determine color based on percentage difference
  if (percentDifference <= 10) {
    // Within 10% of target - green
    return 'green.500';
  } else if (percentDifference <= 20) {
    // Between 10-20% of target - yellow
    return 'yellow.500';
  } else {
    // More than 20% off target - red
    return 'red.500';
  }
}
