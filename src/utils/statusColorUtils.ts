/**
 * Utility functions for calculating and managing status colors
 */
import { getThemeColor } from './themeUtils';
import { normalizeTargetWordCount } from './wordCountUtils';
import { chakraColorToHex } from './colorUtils';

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

  // Within 10% of target - good!
  if (currentWordCount >= targetCount * 0.9 && currentWordCount <= targetCount * 1.1) {
    return 'green.500';
  }
  // Between 80-90% of target - warning!
  else if (currentWordCount >= targetCount * 0.8 && currentWordCount < targetCount * 0.9) {
    return 'yellow.500';
  }
  // Less than 80% of target - behind!
  else if (currentWordCount < targetCount * 0.8) {
    return 'red.500';
  }
  // Over 10% but less than 20% over target - slightly over
  else if (currentWordCount > targetCount * 1.1 && currentWordCount <= targetCount * 1.2) {
    return 'blue.500';
  }
  // More than 20% over target - way over
  else if (currentWordCount > targetCount * 1.2) {
    return 'purple.500';
  }

  return defaultColor;
}

/**
 * Get the status color for UI elements based on various states
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count (string or number)
 * @param isActive Whether the item is active
 * @param isDarkMode Whether dark mode is active
 * @param hasContent Whether the item has content
 * @returns The appropriate color for the current state
 */
export function getStatusColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  isActive: boolean,
  isDarkMode: boolean,
  hasContent: boolean = true
): string {
  // If has no content, use a muted color
  if (!hasContent) {
    return isDarkMode ? 'gray.600' : 'gray.300';
  }

  // If active, use a stronger highlight
  if (isActive) {
    // Use standard status color for active items
    return getWordCountStatusColor(currentWordCount, targetWordCount, isDarkMode ? 'gray.300' : 'gray.600');
  }

  // For inactive items, use a more subtle status color
  const statusColor = getWordCountStatusColor(
    currentWordCount,
    targetWordCount,
    isDarkMode ? 'gray.500' : 'gray.400'
  );

  return statusColor;
}

/**
 * Get the hex color for status indicator
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count
 * @param isActive Whether the item is active
 * @param isDarkMode Whether dark mode is active
 * @param hasContent Whether the item has content
 * @returns The hex color code for the status
 */
export function getStatusHexColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  isActive: boolean,
  isDarkMode: boolean,
  hasContent: boolean = true
): string {
  const chakraColor = getStatusColor(
    currentWordCount,
    targetWordCount,
    isActive,
    isDarkMode,
    hasContent
  );
  
  return chakraColorToHex(chakraColor, isDarkMode);
}
