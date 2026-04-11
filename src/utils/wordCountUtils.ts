/**
 * Utility functions for counting words in text and content
 */

export function countWords(text: string): number {
  if (!text) return 0;

  const strippedText = text.replace(/<[^>]*>/g, ' ');

  return strippedText
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0 && /\p{L}/u.test(word)).length;
}

/**
 * Total words across top-level chapters
 */
export function countBookWords(chapters: { content?: string }[] = []): number {
  return chapters.reduce((total, chapter) => total + countWords(chapter.content || ''), 0);
}

export function normalizeTargetWordCount(
  targetWordCount: number | string | undefined | null
): number | null {
  if (targetWordCount === undefined || targetWordCount === null) return null;

  if (typeof targetWordCount === 'number') {
    return targetWordCount > 0 ? targetWordCount : null;
  }

  const parsed = parseInt(targetWordCount, 10);
  if (!isNaN(parsed) && parsed > 0) {
    return parsed;
  }

  return null;
}
