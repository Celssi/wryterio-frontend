/**
 * Content Models
 *
 * This file contains models related to the content structure of books and chapters.
 */

/**
 * Represents a chapter within a book
 */
export interface Chapter {
  id: string;
  title: string;
  content: string;
  targetWordCount?: string;
  subchapters?: Chapter[];
  parentId?: string;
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
}
