import { runInAction } from 'mobx';

import { BaseStore } from './base/BaseStore';

/**
 * Store for managing general UI state
 */
export class UIStateStore extends BaseStore {
  // Track expanded book IDs in the sidebar
  expandedBookIds: Record<string, boolean> = {};

  /**
   * Set expanded state for a book
   */
  setBookExpanded(bookId: string, isExpanded: boolean): void {
    runInAction(() => {
      this.expandedBookIds = {
        ...this.expandedBookIds,
        [bookId]: isExpanded,
      };
    });
  }

  /**
   * Check if a book is expanded
   */
  isBookExpanded(bookId: string): boolean {
    return Boolean(this.expandedBookIds[bookId]);
  }
}
