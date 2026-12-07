/**
 * Utility functions for calculating and managing status colors
 */
import { chakraColorToHex } from './colorUtils';
import { getWordCountStatus, WordCountStatus } from './wordCountUtils';

/**
 * Theme colours for the word count statuses that carry a meaning of their own.
 * `empty` and `noTarget` fall back to a neutral colour chosen by the caller.
 * Red is intentionally not used: an unfinished chapter is not an error.
 */
const STATUS_COLORS: Partial<Record<WordCountStatus, string>> = {
  inProgress: 'petrol.500',
  nearGoal: 'yellow.500',
  goalReached: 'green.500',
  overGoal: 'purple.500',
};

/**
 * Calculate the status color based on current word count compared to target word count
 *
 * @param currentWordCount The current word count
 * @param targetWordCount The target word count (string or number)
 * @param defaultColor The color to return if no target is set or invalid
 * @returns A color value from the theme (petrol.500, yellow.500, green.500, purple.500 or defaultColor)
 */
export function getWordCountStatusColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  defaultColor: string = 'inherit'
): string {
  const status = getWordCountStatus(currentWordCount, targetWordCount, true);
  return STATUS_COLORS[status] ?? defaultColor;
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
function getStatusColor(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  isActive: boolean,
  isDarkMode: boolean,
  hasContent: boolean = true
): string {
  const status = getWordCountStatus(currentWordCount, targetWordCount, hasContent);

  if (status === 'empty') {
    return isDarkMode ? 'gray.600' : 'gray.300';
  }

  const statusColor = STATUS_COLORS[status];
  if (statusColor) return statusColor;

  // No target: neutral colour, stronger for the active item
  if (isActive) {
    return isDarkMode ? 'gray.300' : 'gray.600';
  }
  return isDarkMode ? 'gray.500' : 'gray.400';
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
