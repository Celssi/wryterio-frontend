import type { PlotTimelinePoint } from '@/models/content';
import { Timestamp } from 'firebase/firestore';
import { makeAutoObservable } from 'mobx';

import { bookOperationsStore } from './bookOperationsStore';
import { bookStateStore } from './bookStateStore';

export interface Note {
  id: string;
  content: string;
  createdAt: Timestamp;
}

export interface StoryElement {
  id: string;
  name: string;
  description: string;
  type: 'character' | 'place' | 'item';
}

export class BookMetadataStore {
  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Add a new note to the current book
   */
  async addNote(note: Omit<Note, 'id' | 'createdAt'>) {
    if (!bookStateStore.currentBook) return;

    const newNote: Note = {
      ...note,
      id: crypto.randomUUID(),
      createdAt: Timestamp.fromDate(new Date()),
    };

    const updatedBook = {
      ...bookStateStore.currentBook,
      notes: [...(bookStateStore.currentBook.notes || []), newNote],
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Update an existing note
   */
  async updateNote(id: string, content: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      notes: (bookStateStore.currentBook.notes || []).map(note =>
        note.id === id ? { ...note, content } : note
      ),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Delete a note
   */
  async deleteNote(id: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      notes: (bookStateStore.currentBook.notes || []).filter(note => note.id !== id),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Add a new story element
   */
  async addStoryElement(element: Omit<StoryElement, 'id'>) {
    if (!bookStateStore.currentBook) return;

    const newElement: StoryElement = {
      ...element,
      id: crypto.randomUUID(),
    };

    const updatedBook = {
      ...bookStateStore.currentBook,
      storyElements: [...(bookStateStore.currentBook.storyElements || []), newElement],
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Update an existing story element
   */
  async updateStoryElement(id: string, element: Omit<StoryElement, 'id'>) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      storyElements: (bookStateStore.currentBook.storyElements || []).map(e =>
        e.id === id ? { ...element, id } : e
      ),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Delete a story element
   */
  async deleteStoryElement(id: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      storyElements: (bookStateStore.currentBook.storyElements || []).filter(e => e.id !== id),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Generate a plot timeline based on the Save the Cat structure
   * Accepts plot points with translations
   */
  async generatePlotTimeline(plotPoints: Array<Omit<PlotTimelinePoint, 'id'>>) {
    if (!bookStateStore.currentBook) return;

    const plotTimeline: PlotTimelinePoint[] = plotPoints.map(point => ({
      ...point,
      id: crypto.randomUUID(),
    }));

    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimeline,
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Add a custom plot timeline point
   */
  async addPlotTimelinePoint(point: Omit<PlotTimelinePoint, 'id'>) {
    if (!bookStateStore.currentBook) return;

    const newPoint: PlotTimelinePoint = {
      ...point,
      id: crypto.randomUUID(),
    };

    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimeline: [...(bookStateStore.currentBook.plotTimeline || []), newPoint],
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Update an existing plot timeline point
   */
  async updatePlotTimelinePoint(id: string, point: Omit<PlotTimelinePoint, 'id'>) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimeline: (bookStateStore.currentBook.plotTimeline || []).map(p =>
        p.id === id ? { ...point, id } : p
      ),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Delete a plot timeline point
   */
  async deletePlotTimelinePoint(id: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimeline: (bookStateStore.currentBook.plotTimeline || []).filter(p => p.id !== id),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Clear the entire plot timeline
   */
  async clearPlotTimeline() {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimeline: [],
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Add a custom act name for the plot timeline
   */
  async addPlotTimelineCustomAct(name: string) {
    if (!bookStateStore.currentBook) return;
    const trimmed = name.trim();
    if (!trimmed) return;

    const customActs = bookStateStore.currentBook.plotTimelineCustomActs || [];
    if (customActs.includes(trimmed)) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimelineCustomActs: [...customActs, trimmed],
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Remove a custom act name from the plot timeline
   */
  async removePlotTimelineCustomAct(name: string) {
    if (!bookStateStore.currentBook) return;

    const customActs = bookStateStore.currentBook.plotTimelineCustomActs || [];
    const updatedBook = {
      ...bookStateStore.currentBook,
      plotTimelineCustomActs: customActs.filter(a => a !== name),
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }

  /**
   * Update the book plan (outline document)
   */
  async updateBookPlan(bookPlan: string) {
    if (!bookStateStore.currentBook) return;

    const updatedBook = {
      ...bookStateStore.currentBook,
      bookPlan,
    };

    bookStateStore.updateBookInState(updatedBook);
    bookStateStore.currentBook = updatedBook;

    await bookOperationsStore.saveToStorage();
  }
}

// Create a singleton instance
export const bookMetadataStore = new BookMetadataStore();
