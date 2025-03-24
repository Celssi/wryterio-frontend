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
}

// Create a singleton instance
export const bookMetadataStore = new BookMetadataStore();
