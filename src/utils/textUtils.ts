/**
 * Utility functions for text processing
 */

import { getThemeColor } from './themeUtils';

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
  const targetCount = normalizeTargetWordCount(targetWordCount);
  if (targetCount === null) return defaultColor;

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
 * Convert Chakra UI color to hex color code
 *
 * @param color The color from Chakra UI theme
 * @param isDarkMode Whether dark mode is active
 * @returns The hex color code
 */
export function chakraColorToHex(color: string, isDarkMode: boolean): string {
  // This is a simplified mapping - in a real app, you might get these from the theme
  const colorMap: { [key: string]: { dark: string; light: string } } = {
    'teal.500': { dark: '#38B2AC', light: '#319795' },
    'blue.500': { dark: '#4299E1', light: '#3182CE' },
    'green.500': { dark: '#48BB78', light: '#38A169' },
    'yellow.500': { dark: '#ECC94B', light: '#D69E2E' },
    'red.500': { dark: '#F56565', light: '#E53E3E' },
    'gray.500': { dark: '#718096', light: '#4A5568' },
    'gray.300': { dark: '#CBD5E0', light: '#E2E8F0' },
    'gray.600': { dark: '#4A5568', light: '#718096' },
    'gray.400': { dark: '#A0AEC0', light: '#CBD5E0' },
  };

  const colorInfo = colorMap[color];
  if (!colorInfo) return '#888888'; // Default fallback
  
  return getThemeColor(colorInfo.dark, colorInfo.light, isDarkMode ? 'dark' : 'light');
}

/**
 * Get color based on current word count compared to target
 */
export function getStatusColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  isActive: boolean,
  isDarkMode: boolean,
  hasContent: boolean = true
): string {
  // If not active or no content, return the inactive color
  if (!isActive || !hasContent) {
    return getThemeColor('gray.600', 'gray.300', isDarkMode ? 'dark' : 'light');
  }

  const targetCount = normalizeTargetWordCount(targetWordCount);
  if (targetCount === null) return getThemeColor('blue.400', 'blue.500', isDarkMode ? 'dark' : 'light');

  // Get word count status color
  return getWordCountStatusColor(currentWordCount, targetCount, getThemeColor('gray.400', 'gray.500', isDarkMode ? 'dark' : 'light'));
}

/**
 * Get a hex color value for icons based on status
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count
 * @param isActive Whether the item is active
 * @param isDarkMode Whether dark mode is active
 * @param hasContent Whether the item has content
 * @returns A hex color value for use with icons
 */
export function getStatusHexColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  isActive: boolean,
  isDarkMode: boolean,
  hasContent: boolean = true
): string {
  // Get the Chakra color first
  const chakraColor = getStatusColor(
    currentWordCount,
    targetWordCount,
    isActive,
    isDarkMode,
    hasContent
  );

  // Convert to hex
  return chakraColorToHex(chakraColor, isDarkMode);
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
    const subchapterWordCount = chapter.subchapters 
      ? countTotalWords('', chapter.subchapters)
      : 0;
    
    return total + chapterWordCount + subchapterWordCount;
  }, 0);
}
