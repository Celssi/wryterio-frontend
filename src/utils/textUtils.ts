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

  // Trim whitespace and handle empty strings
  const trimmedText = text.trim();
  if (!trimmedText) return 0;

  // Split by whitespace and filter out empty strings
  // This handles multiple consecutive spaces, tabs, newlines, etc.
  const words = trimmedText.split(/\s+/).filter(Boolean);
  return words.length;
}
