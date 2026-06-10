import { Book, Chapter } from '@/models';

/** Nested chapter shape from older Firestore documents */
interface LegacyChapter {
  id: string;
  title: string;
  content: string;
  description?: string;
  targetWordCount?: string;
  subchapters?: LegacyChapter[];
  parentId?: string;
}

/**
 * Flatten nested chapters (parent then children, depth-first) into a single list
 * without subchapters or parentId.
 */
function flattenChaptersTree(chapters: LegacyChapter[]): Chapter[] {
  const out: Chapter[] = [];
  for (const c of chapters) {
    const { subchapters, parentId: _p, ...rest } = c;
    const chapter: Chapter = {
      id: rest.id,
      title: rest.title,
      content: rest.content,
    };
    if (rest.description !== undefined) chapter.description = rest.description;
    if (rest.targetWordCount !== undefined) chapter.targetWordCount = rest.targetWordCount;
    out.push(chapter);
    if (subchapters?.length) {
      out.push(...flattenChaptersTree(subchapters));
    }
  }
  return out;
}

/**
 * Normalize a book loaded from storage: no nested chapters.
 */
export function normalizeBookChapters(book: Book): Book {
  return {
    ...book,
    chapters: flattenChaptersTree(book.chapters as LegacyChapter[]),
  };
}

/**
 * Updates a book by applying a transformation to a specific top-level chapter
 */
export function updateBookChapter(
  book: Book,
  chapterId: string,
  transformFn: (chapter: Chapter) => Chapter
): Book {
  return {
    ...book,
    chapters: book.chapters.map(ch => (ch.id === chapterId ? transformFn(ch) : ch)),
  };
}

/**
 * Removes a chapter from the top-level list
 */
export function filterChaptersById(chapters: Chapter[], targetId: string): Chapter[] {
  return chapters.filter(chapter => chapter.id !== targetId);
}

/**
 * Reorders an array of chapters based on an array of IDs
 */
export function reorderChaptersById(chapters: Chapter[], orderedIds: string[]): Chapter[] {
  const chaptersMap = chapters.reduce<Record<string, Chapter>>((map, chapter) => {
    map[chapter.id] = chapter;
    return map;
  }, {});

  return orderedIds.flatMap(id => {
    const chapter = chaptersMap[id];
    return chapter ? [chapter] : [];
  });
}
