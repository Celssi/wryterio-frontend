import { Timestamp } from 'firebase/firestore';
import { makeAutoObservable } from 'mobx';

import type { PlotTimelinePoint } from '@/models/content';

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
   */
  async generatePlotTimeline() {
    if (!bookStateStore.currentBook) return;

    const plotTimeline: PlotTimelinePoint[] = [
      {
        id: crypto.randomUUID(),
        name: 'Opening Image',
        description: 'The first impression of the hero and their world',
        percentageStart: 0,
        percentageEnd: 1,
        act: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'Theme Stated',
        description: 'A character hints at the story\'s central theme',
        percentageStart: 5,
        percentageEnd: 5,
        act: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'Setup',
        description: 'Explores the hero\'s flawed status quo',
        percentageStart: 1,
        percentageEnd: 10,
        act: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'Catalyst',
        description: 'An inciting incident occurs, changing the hero\'s life',
        percentageStart: 10,
        percentageEnd: 10,
        act: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'Debate',
        description: 'The hero reacts to the catalyst and questions their next move',
        percentageStart: 10,
        percentageEnd: 20,
        act: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'Break into Two',
        description: 'The hero decides to act and enters a new world or way of thinking',
        percentageStart: 20,
        percentageEnd: 20,
        act: 1,
      },
      {
        id: crypto.randomUUID(),
        name: 'B Story',
        description: 'A secondary storyline is introduced, often a relationship that helps the hero',
        percentageStart: 22,
        percentageEnd: 22,
        act: 2,
      },
      {
        id: crypto.randomUUID(),
        name: 'Fun and Games',
        description: 'The hero explores their new world, facing challenges and triumphs',
        percentageStart: 20,
        percentageEnd: 50,
        act: 2,
      },
      {
        id: crypto.randomUUID(),
        name: 'Midpoint',
        description: 'A significant event occurs, raising the stakes or presenting a false victory',
        percentageStart: 50,
        percentageEnd: 50,
        act: 2,
      },
      {
        id: crypto.randomUUID(),
        name: 'Bad Guys Close In',
        description: 'Things start to go downhill for the hero',
        percentageStart: 50,
        percentageEnd: 75,
        act: 3,
      },
      {
        id: crypto.randomUUID(),
        name: 'All Is Lost',
        description: 'The hero experiences a major defeat, hitting rock bottom',
        percentageStart: 75,
        percentageEnd: 75,
        act: 3,
      },
      {
        id: crypto.randomUUID(),
        name: 'Dark Night of the Soul',
        description: 'The hero faces their despair and reflects on what went wrong',
        percentageStart: 75,
        percentageEnd: 80,
        act: 3,
      },
      {
        id: crypto.randomUUID(),
        name: 'Break into Three',
        description: 'The hero realizes a crucial truth, leading them to a new plan',
        percentageStart: 80,
        percentageEnd: 80,
        act: 3,
      },
      {
        id: crypto.randomUUID(),
        name: 'The Finale',
        description: 'The hero confronts the final challenge',
        percentageStart: 80,
        percentageEnd: 99,
        act: 4,
      },
      {
        id: crypto.randomUUID(),
        name: 'Final Image',
        description: 'A mirror image of the opening image, showing how much the hero has changed',
        percentageStart: 99,
        percentageEnd: 100,
        act: 4,
      },
    ];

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
}

// Create a singleton instance
export const bookMetadataStore = new BookMetadataStore();
