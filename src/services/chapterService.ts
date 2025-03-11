import { v4 as uuidv4 } from 'uuid';

import { Chapter } from '@/models';
import { textService } from './textService';

/**
 * Service for handling chapter-related operations
 */
export class ChapterService {
  /**
   * Create a new chapter with default values
   *
   * @param title The chapter title
   * @param content Optional initial content
   * @param targetWordCount Optional target word count
   * @returns The new chapter object
   */
  createChapter(title: string, content: string = '', targetWordCount: string = ''): Chapter {
    return {
      id: uuidv4(),
      title,
      content,
      targetWordCount,
    };
  }

  /**
   * Get the current word count for a chapter
   *
   * @param chapter The chapter to count words for
   * @returns The word count
   */
  getWordCount(chapter: Chapter): number {
    return textService.countWords(chapter.content || '');
  }

  /**
   * Get the word count status color for a chapter
   *
   * @param chapter The chapter to get status for
   * @param defaultColor Default color to return if no target
   * @returns The status color
   */
  getWordCountStatusColor(chapter: Chapter, defaultColor: string = 'inherit'): string {
    const wordCount = this.getWordCount(chapter);
    return textService.getWordCountStatusColor(
      wordCount,
      chapter.targetWordCount || '',
      defaultColor
    );
  }

  /**
   * Get the word count status message for a chapter
   *
   * @param chapter The chapter to get status for
   * @param t Translation function
   * @returns The status message
   */
  getWordCountStatusMessage(chapter: Chapter, t: any): string {
    const wordCount = this.getWordCount(chapter);
    return textService.getWordCountStatusMessage(wordCount, chapter.targetWordCount || '', t);
  }

  /**
   * Update a chapter with new values
   *
   * @param chapter The chapter to update
   * @param updates The updates to apply
   * @returns The updated chapter
   */
  updateChapter(chapter: Chapter, updates: Partial<Chapter>): Chapter {
    return {
      ...chapter,
      ...updates,
    };
  }
}

// Export a singleton instance
export const chapterService = new ChapterService();
