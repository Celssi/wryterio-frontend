import { Chapter } from '@/models';

/**
 * Interface for the ChapterOperationsStore
 * This store manages CRUD operations on chapters
 */
export interface IChapterOperationsStore {
  createChapter(title: string): Promise<Chapter>;
  addChapter(title: string): Promise<Chapter | null>;
  duplicateChapter(sourceChapterId: string): Promise<Chapter | null>;
  deleteChapter(chapterId: string, fromDangerMode?: boolean): Promise<void>;
  updateChapterContent(chapterId: string, content: string): Promise<void>;
  updateChapterTitle(chapterId: string, title: string): Promise<void>;
  updateChapterDescription(chapterId: string, description: string): Promise<void>;
  updateChapterTargetWordCount(chapterId: string, targetWordCount: string): Promise<void>;
  reorderChapters(reorderedChapterIds: string[]): Promise<void>;
}
