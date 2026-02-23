import { Chapter } from '@/models';

/**
 * Interface for the ChapterOperationsStore
 * This store manages CRUD operations on chapters and subchapters
 */
export interface IChapterOperationsStore {
  // Chapter operations
  createChapter(title: string): Promise<Chapter>;
  addChapter(title: string): Promise<Chapter | null>;
  deleteChapter(chapterId: string, fromDangerMode?: boolean): Promise<void>;
  updateChapterContent(chapterId: string, content: string): Promise<void>;
  updateChapterTitle(chapterId: string, title: string): Promise<void>;
  updateChapterDescription(chapterId: string, description: string): Promise<void>;
  updateChapterTargetWordCount(chapterId: string, targetWordCount: string): Promise<void>;
  reorderChapters(reorderedChapterIds: string[]): Promise<void>;

  // Subchapter operations
  createSubchapter(parentChapterId: string, title: string): Promise<Chapter | null>;
  deleteSubchapter(subchapterId: string, fromDangerMode?: boolean): Promise<void>;
  updateSubchapterContent(subchapterId: string, content: string): Promise<void>;
  updateSubchapterTitle(subchapterId: string, title: string): Promise<void>;
  updateSubchapterDescription(subchapterId: string, description: string): Promise<void>;
  updateSubchapterTargetWordCount(subchapterId: string, targetWordCount: string): Promise<void>;
  reorderSubchapters(parentChapterId: string, reorderedSubchapterIds: string[]): Promise<void>;
}
