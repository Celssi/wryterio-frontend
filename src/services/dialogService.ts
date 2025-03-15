import { makeAutoObservable } from 'mobx';

type DialogType =
  | 'deleteBook'
  | 'deleteChapter'
  | 'deleteSubchapter'
  | 'createBook'
  | 'about'
  | 'settings'
  | 'pricing';

/**
 * Type for data that can be associated with dialogs
 */
type DialogDataType = string | number | boolean | object | null | undefined;

/**
 * Service for managing dialog visibility and state
 */
export class DialogService {
  // Track which dialogs are open
  private openDialogs: Record<DialogType, boolean> = {
    deleteBook: false,
    deleteChapter: false,
    deleteSubchapter: false,
    createBook: false,
    about: false,
    settings: false,
    pricing: false,
  };

  // Store data associated with dialogs
  private dialogData: Record<string, DialogDataType> = {};

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Open a dialog with optional data
   *
   * @param dialogType The type of dialog to open
   * @param data Optional data to associate with the dialog
   */
  openDialog(dialogType: DialogType, data?: DialogDataType): void {
    this.openDialogs[dialogType] = true;
    if (data !== undefined) {
      this.dialogData[dialogType] = data;
    }
  }

  /**
   * Close a dialog
   *
   * @param dialogType The type of dialog to close
   */
  closeDialog(dialogType: DialogType): void {
    this.openDialogs[dialogType] = false;
    delete this.dialogData[dialogType];
  }

  /**
   * Check if a dialog is open
   *
   * @param dialogType The type of dialog to check
   * @returns Whether the dialog is open
   */
  isDialogOpen(dialogType: DialogType): boolean {
    return this.openDialogs[dialogType];
  }

  /**
   * Get data associated with a dialog
   *
   * @param dialogType The type of dialog
   * @returns The data associated with the dialog, or undefined if none
   */
  getDialogData<T>(dialogType: DialogType): T | undefined {
    return this.dialogData[dialogType] as T;
  }
}

// Export a singleton instance
export const dialogService = new DialogService();
