import { makeAutoObservable } from 'mobx';

/**
 * Store for managing general UI state
 */
export class UIStateStore {
  // Whether the page is loading
  isLoading: boolean = false;

  // Track expanded book IDs in the sidebar
  expandedBookIds: Record<string, boolean> = {};

  // Track which dialogs are open
  openDialogs: Record<string, boolean> = {
    deleteBook: false,
    deleteChapter: false,
    createBook: false,
    about: false,
  };

  // Currently selected item for dialogs
  selectedItemId: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Set loading state
   */
  setLoading(isLoading: boolean): void {
    this.isLoading = isLoading;
  }

  /**
   * Toggle expanded state for a book
   */
  toggleBookExpanded(bookId: string): void {
    this.expandedBookIds[bookId] = !this.expandedBookIds[bookId];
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
    return !!this.expandedBookIds[bookId];
  }

  /**
   * Open a dialog
   */
  openDialog(dialogName: keyof typeof this.openDialogs, itemId?: string): void {
    this.openDialogs[dialogName] = true;
    if (itemId) {
      this.selectedItemId = itemId;
    }
  }

  /**
   * Close a dialog
   */
  closeDialog(dialogName: keyof typeof this.openDialogs): void {
    this.openDialogs[dialogName] = false;
    this.selectedItemId = null;
  }

  /**
   * Check if a dialog is open
   */
  isDialogOpen(dialogName: keyof typeof this.openDialogs): boolean {
    return !!this.openDialogs[dialogName];
  }

  /**
   * Reset UI state
   */
  reset(): void {
    this.isLoading = false;
    this.expandedBookIds = {};
    this.openDialogs = {
      deleteBook: false,
      deleteChapter: false,
      createBook: false,
      about: false,
    };
    this.selectedItemId = null;
  }
} 