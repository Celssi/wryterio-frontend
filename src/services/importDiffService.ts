import { Book, Chapter } from '@/models/content';
import { htmlContentToMarkdown } from '@/utils/bookToMarkdown';
import { v4 as uuidv4 } from 'uuid';

export type ImportChangeType =
  | 'book-title'
  | 'book-author'
  | 'book-description'
  | 'chapter-title'
  | 'chapter-content'
  | 'chapter-add'
  | 'chapter-remove';

export type ImportChangeDecision = 'accept' | 'reject';

export interface ImportChangePanelEdits {
  current: string;
  imported: string;
}

export type ImportReviewEdits = Record<string, ImportChangePanelEdits>;

export interface ImportReviewResult {
  decisions: Record<string, ImportChangeDecision>;
  edits: ImportReviewEdits;
}

export interface ImportChange {
  id: string;
  type: ImportChangeType;
  label: string;
  contextTitle?: string;
  chapterId?: string;
  importedChapterIndex?: number;
  insertAtIndex?: number;
  oldValue: string;
  newValue: string;
}

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizeText(value: string | undefined): string {
  return (value ?? '').trim();
}

function normalizeContentForCompare(content: string): string {
  const markdown = content.includes('<') ? htmlContentToMarkdown(content) : content;
  return markdown
    .replace(/\r\n/g, '\n')
    .trim()
    .replace(/\n{3,}/g, '\n\n');
}

function contentToDisplay(content: string): string {
  if (!content) return '';
  return content.includes('<') ? htmlContentToMarkdown(content) : content;
}

function createBookFieldChange(
  type: 'book-title' | 'book-author' | 'book-description',
  label: string,
  oldValue: string | undefined,
  newValue: string | undefined
): ImportChange | null {
  const oldNormalized = normalizeText(oldValue);
  const newNormalized = normalizeText(newValue);

  if (oldNormalized === newNormalized) {
    return null;
  }

  return {
    id: uuidv4(),
    type,
    label,
    oldValue: oldNormalized,
    newValue: newNormalized,
  };
}

interface ChapterMatch {
  existingId: string;
  importedIndex: number;
}

function matchChapters(existing: Chapter[], imported: Chapter[]): ChapterMatch[] {
  const matches: ChapterMatch[] = [];
  const usedExisting = new Set<string>();
  const usedImported = new Set<number>();

  imported.forEach((importedChapter, importedIndex) => {
    const titleMatch = existing.find(
      chapter =>
        !usedExisting.has(chapter.id) &&
        normalizeTitle(chapter.title) === normalizeTitle(importedChapter.title)
    );

    if (titleMatch) {
      matches.push({ existingId: titleMatch.id, importedIndex });
      usedExisting.add(titleMatch.id);
      usedImported.add(importedIndex);
    }
  });

  imported.forEach((_, importedIndex) => {
    if (usedImported.has(importedIndex)) return;

    const existingAtIndex = existing[importedIndex];
    if (existingAtIndex && !usedExisting.has(existingAtIndex.id)) {
      matches.push({ existingId: existingAtIndex.id, importedIndex });
      usedExisting.add(existingAtIndex.id);
      usedImported.add(importedIndex);
    }
  });

  return matches;
}

export function computeImportDiff(existingBook: Book, importedBook: Book): ImportChange[] {
  const changes: ImportChange[] = [];

  const titleChange = createBookFieldChange(
    'book-title',
    'Book title',
    existingBook.title,
    importedBook.title
  );
  if (titleChange) changes.push(titleChange);

  const authorChange = createBookFieldChange(
    'book-author',
    'Author',
    existingBook.author,
    importedBook.author
  );
  if (authorChange) changes.push(authorChange);

  const descriptionChange = createBookFieldChange(
    'book-description',
    'Description',
    existingBook.description,
    importedBook.description
  );
  if (descriptionChange) changes.push(descriptionChange);

  const matches = matchChapters(existingBook.chapters, importedBook.chapters);
  const matchedExistingIds = new Set(matches.map(match => match.existingId));
  const matchedImportedIndices = new Set(matches.map(match => match.importedIndex));
  const existingChaptersById = new Map<string, Book['chapters'][number]>();
  for (const chapter of existingBook.chapters) {
    if (!existingChaptersById.has(chapter.id)) {
      existingChaptersById.set(chapter.id, chapter);
    }
  }

  for (const match of matches) {
    const existingChapter = existingChaptersById.get(match.existingId);
    const importedChapter = importedBook.chapters[match.importedIndex];

    if (!existingChapter || !importedChapter) continue;

    if (normalizeTitle(existingChapter.title) !== normalizeTitle(importedChapter.title)) {
      changes.push({
        id: uuidv4(),
        type: 'chapter-title',
        label: `Chapter title: ${existingChapter.title}`,
        contextTitle: existingChapter.title,
        chapterId: existingChapter.id,
        importedChapterIndex: match.importedIndex,
        oldValue: existingChapter.title,
        newValue: importedChapter.title,
      });
    }

    const oldContent = normalizeContentForCompare(existingChapter.content);
    const newContent = normalizeContentForCompare(importedChapter.content);

    if (oldContent !== newContent) {
      changes.push({
        id: uuidv4(),
        type: 'chapter-content',
        label: `Chapter content: ${importedChapter.title}`,
        contextTitle: importedChapter.title,
        chapterId: existingChapter.id,
        importedChapterIndex: match.importedIndex,
        oldValue: contentToDisplay(existingChapter.content),
        newValue: contentToDisplay(importedChapter.content),
      });
    }
  }

  importedBook.chapters.forEach((importedChapter, importedIndex) => {
    if (matchedImportedIndices.has(importedIndex)) return;

    changes.push({
      id: uuidv4(),
      type: 'chapter-add',
      label: `New chapter: ${importedChapter.title}`,
      contextTitle: importedChapter.title,
      importedChapterIndex: importedIndex,
      insertAtIndex: importedIndex,
      oldValue: '',
      newValue: `${importedChapter.title}\n\n${contentToDisplay(importedChapter.content)}`.trim(),
    });
  });

  existingBook.chapters.forEach(existingChapter => {
    if (matchedExistingIds.has(existingChapter.id)) return;

    changes.push({
      id: uuidv4(),
      type: 'chapter-remove',
      label: `Remove chapter: ${existingChapter.title}`,
      contextTitle: existingChapter.title,
      chapterId: existingChapter.id,
      oldValue: `${existingChapter.title}\n\n${contentToDisplay(existingChapter.content)}`.trim(),
      newValue: '',
    });
  });

  return changes;
}

export function formatChangeType(type: ImportChangeType): string {
  switch (type) {
    case 'book-title':
      return 'Title';
    case 'book-author':
      return 'Author';
    case 'book-description':
      return 'Description';
    case 'chapter-title':
      return 'Chapter title';
    case 'chapter-content':
      return 'Chapter content';
    case 'chapter-add':
      return 'New chapter';
    case 'chapter-remove':
      return 'Remove chapter';
  }
}

export function createInitialReviewEdits(changes: ImportChange[]): ImportReviewEdits {
  return Object.fromEntries(
    changes.map(change => [change.id, { current: change.oldValue, imported: change.newValue }])
  );
}

export function getImportChangeEdits(
  change: ImportChange,
  edits: ImportReviewEdits | undefined
): ImportChangePanelEdits {
  return edits?.[change.id] ?? { current: change.oldValue, imported: change.newValue };
}

export function parseChapterAddMarkdown(value: string): { title: string; contentMarkdown: string } {
  const trimmed = value.trim();
  if (!trimmed) {
    return { title: 'Untitled chapter', contentMarkdown: '' };
  }

  const separatorIndex = trimmed.indexOf('\n');
  if (separatorIndex === -1) {
    return { title: trimmed, contentMarkdown: '' };
  }

  return {
    title: trimmed.slice(0, separatorIndex).trim() || 'Untitled chapter',
    contentMarkdown: trimmed.slice(separatorIndex).trim(),
  };
}
