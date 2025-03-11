import { makeAutoObservable } from 'mobx';

/**
 * Store for managing general UI state
 */
export class UIStateStore {
  // Track expanded book IDs in the sidebar
  expandedBookIds: Record<string, boolean> = {};

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Set expanded state for a book
   */
  setBookExpanded(bookId: string, isExpanded: boolean): void {
    this.expandedBookIds[bookId] = isExpanded;
  }

  /**
   * Check if a book is expanded
   */
  isBookExpanded(bookId: string): boolean {
    return this.expandedBookIds[bookId];
  }
}
