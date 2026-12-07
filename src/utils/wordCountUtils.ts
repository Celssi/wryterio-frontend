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

/**
 * Progress of a chapter (or book) towards its target word count.
 *
 * - `empty`: there is no text yet
 * - `noTarget`: there is text but no (valid) target word count
 * - `inProgress`: below 80% of the target
 * - `nearGoal`: 80% or more of the target, but not there yet
 * - `goalReached`: target reached (100%–120%)
 * - `overGoal`: more than 20% over the target
 */
export type WordCountStatus =
  'empty' | 'noTarget' | 'inProgress' | 'nearGoal' | 'goalReached' | 'overGoal';

export const NEAR_GOAL_RATIO = 0.8;
export const OVER_GOAL_RATIO = 1.2;

export function getWordCountStatus(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null,
  hasContent: boolean = true
): WordCountStatus {
  if (!hasContent || currentWordCount <= 0) return 'empty';

  const targetCount = normalizeTargetWordCount(targetWordCount);
  if (targetCount === null) return 'noTarget';

  const ratio = currentWordCount / targetCount;
  if (ratio > OVER_GOAL_RATIO) return 'overGoal';
  if (ratio >= 1) return 'goalReached';
  if (ratio >= NEAR_GOAL_RATIO) return 'nearGoal';
  return 'inProgress';
}

/**
 * Whether the status means the target word count has been met.
 */
export function isWordCountGoalMet(status: WordCountStatus): boolean {
  return status === 'goalReached' || status === 'overGoal';
}

/**
 * Completion percentage towards the target (rounded, not capped), or null without a target.
 */
export function getWordCountPercent(
  currentWordCount: number,
  targetWordCount: number | string | undefined | null
): number | null {
  const targetCount = normalizeTargetWordCount(targetWordCount);
  if (targetCount === null) return null;
  return Math.round((currentWordCount / targetCount) * 100);
}
