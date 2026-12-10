/**
 * Content Models
 *
 * This file contains models related to the content structure of books and chapters.
 */
import { Timestamp } from 'firebase/firestore';

/**
 * Represents a note within a book
 */
export interface Note {
  id: string;
  content: string;
  createdAt: Timestamp;
}

/**
 * Represents a story element (character, place, item) within a book
 */
export interface StoryElement {
  id: string;
  name: string;
  description: string;
  type: 'character' | 'place' | 'item';
}

/**
 * Represents a point in the plot timeline.
 * act: 0 = Custom (ungrouped), 1-4 = Save the Cat (Act 1, 2A, 2B, 3), string = custom act name
 */
export interface PlotTimelinePoint {
  id: string;
  name: string;
  description: string;
  percentageStart: number;
  percentageEnd: number;
  act: number | string;
  notes?: string;
}

/**
 * Book language used for publishing exports (chapter labels, TOC, etc.)
 */
export type BookLanguage = 'fi' | 'en';

/**
 * Represents a chapter within a book
 */
export interface Chapter {
  id: string;
  title: string;
  content: string;
  description?: string;
  targetWordCount?: string;
}

/**
 * Represents a book with multiple chapters
 */
export interface Book {
  id: string;
  title: string;
  chapters: Chapter[];
  author?: string;
  description?: string;
  targetWordCount?: string;
  notes?: Note[];
  storyElements?: StoryElement[];
  plotTimeline?: PlotTimelinePoint[];
  plotTimelineCustomActs?: string[];
  bookPlan?: string;
  coverImageUrl?: string;
  dedication?: string;
  lang?: BookLanguage;
  /**
   * Epoch milliseconds of the last time the book was opened. Optional so
   * older documents remain valid.
   */
  lastOpenedAt?: number;
}
