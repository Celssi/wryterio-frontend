/**
 * Utilities for searching chapter text (content) in the book navigation.
 *
 * The search is intentionally pure and side-effect free: it only looks at the
 * chapter content that is already in memory (for example the chapters loaded
 * for the word count display). It never fetches chapter text from the network.
 */
import type { Book } from '@/models';

/** A match found inside a chapter's text content. */
export interface ChapterTextHit {
  bookId: string;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  /** Short plain-text excerpt (at most 80 characters) around the match. */
  excerpt: string;
}

/** Maximum number of text hits returned by `findChapterTextHits`. */
export const MAX_TEXT_HITS = 20;

/** A needle shorter than this is not searched in chapter text. */
export const MIN_TEXT_NEEDLE_LENGTH = 2;

/** Maximum length (in characters) of the returned excerpt. */
const MAX_EXCERPT_LENGTH = 80;

/**
 * Replaces HTML tags with whitespace so that a match cannot land inside a tag
 * name or attribute, and words split by a tag stay separate.
 */
export function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, ' ');
}

/**
 * Builds an excerpt of at most 80 characters centered around the match at
 * `index`. Ellipsis markers ('…') indicate truncated edges and count towards
 * the length limit, so the excerpt itself never exceeds 80 characters.
 */
function buildExcerpt(text: string, index: number): string {
  const textEnd = text.length;
  const start = Math.max(0, index - Math.floor(MAX_EXCERPT_LENGTH / 2));
  const hasPrefix = start > 0;
  const hasSuffix = textEnd > start + MAX_EXCERPT_LENGTH;
  // Reserve one ellipsis character for each truncated edge so the final
  // excerpt stays within MAX_EXCERPT_LENGTH.
  const budget = MAX_EXCERPT_LENGTH - (hasPrefix ? 1 : 0) - (hasSuffix ? 1 : 0);
  const end = start + budget;
  return `${hasPrefix ? '…' : ''}${text.slice(start, end)}${hasSuffix ? '…' : ''}`;
}

/**
 * Finds occurrences of `needle` (case-insensitive, lower-cased) in the text
 * content of the given books' chapters. Only chapters that already have their
 * content in memory are considered; empty content is skipped. At most
 * {@link MAX_TEXT_HITS} hits are returned.
 */
export function findChapterTextHits(books: Book[], needle: string): ChapterTextHit[] {
  const normalizedNeedle = needle.trim().toLocaleLowerCase();
  if (normalizedNeedle.length < MIN_TEXT_NEEDLE_LENGTH) return [];

  const hits: ChapterTextHit[] = [];
  for (const book of books) {
    for (const chapter of book.chapters) {
      const content = chapter.content;
      if (!content) continue;

      const text = stripHtmlTags(content).replace(/\s+/g, ' ').trim();
      const haystack = text.toLocaleLowerCase();
      const matchLength = normalizedNeedle.length;

      let index = haystack.indexOf(normalizedNeedle);
      while (index !== -1) {
        hits.push({
          bookId: book.id,
          bookTitle: book.title,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          excerpt: buildExcerpt(text, index),
        });
        if (hits.length >= MAX_TEXT_HITS) return hits;
        index = haystack.indexOf(normalizedNeedle, index + matchLength);
      }
    }
  }
  return hits;
}
