import { Book } from '@/models';

/**
 * Generic type for items with an ID
 */
export interface Identifiable {
  id: string;
}

/**
 * Type for the callback function that updates book state and saves to storage
 */
export type BookUpdateCallback = (updatedBook: Book) => Promise<void>;

/**
 * Generic helper to add an item to a book's array property
 *
 * @param currentBook The current book
 * @param arrayKey The key of the array property in the book
 * @param newItem The item to add (with id already generated)
 * @param onUpdate Callback to update state and save
 */
export async function addItemToBookArray<T extends Identifiable>(
  currentBook: Book | null,
  arrayKey: keyof Book,
  newItem: T,
  onUpdate: BookUpdateCallback
): Promise<void> {
  if (!currentBook) return;

  const currentArray = (currentBook[arrayKey] as T[] | undefined) || [];
  const updatedBook = {
    ...currentBook,
    [arrayKey]: [...currentArray, newItem],
  };

  await onUpdate(updatedBook);
}

/**
 * Generic helper to update an item in a book's array property
 *
 * @param currentBook The current book
 * @param arrayKey The key of the array property in the book
 * @param itemId The ID of the item to update
 * @param updateFn Function that takes the old item and returns the updated item
 * @param onUpdate Callback to update state and save
 */
export async function updateItemInBookArray<T extends Identifiable>(
  currentBook: Book | null,
  arrayKey: keyof Book,
  itemId: string,
  updateFn: (oldItem: T) => T,
  onUpdate: BookUpdateCallback
): Promise<void> {
  if (!currentBook) return;

  const currentArray = (currentBook[arrayKey] as T[] | undefined) || [];
  const updatedBook = {
    ...currentBook,
    [arrayKey]: currentArray.map(item =>
      item.id === itemId ? updateFn(item) : item
    ),
  };

  await onUpdate(updatedBook);
}

/**
 * Generic helper to delete an item from a book's array property
 *
 * @param currentBook The current book
 * @param arrayKey The key of the array property in the book
 * @param itemId The ID of the item to delete
 * @param onUpdate Callback to update state and save
 */
export async function deleteItemFromBookArray<T extends Identifiable>(
  currentBook: Book | null,
  arrayKey: keyof Book,
  itemId: string,
  onUpdate: BookUpdateCallback
): Promise<void> {
  if (!currentBook) return;

  const currentArray = (currentBook[arrayKey] as T[] | undefined) || [];
  const updatedBook = {
    ...currentBook,
    [arrayKey]: currentArray.filter(item => item.id !== itemId),
  };

  await onUpdate(updatedBook);
}

/**
 * Generic helper to replace an entire array in a book
 *
 * @param currentBook The current book
 * @param arrayKey The key of the array property in the book
 * @param newArray The new array to set
 * @param onUpdate Callback to update state and save
 */
export async function replaceBookArray<T>(
  currentBook: Book | null,
  arrayKey: keyof Book,
  newArray: T[],
  onUpdate: BookUpdateCallback
): Promise<void> {
  if (!currentBook) return;

  const updatedBook = {
    ...currentBook,
    [arrayKey]: newArray,
  };

  await onUpdate(updatedBook);
}

/**
 * Helper to create a standard book update callback
 * This encapsulates the common pattern of updating state and saving to storage
 *
 * @param updateBookInState Function to update book in state
 * @param setCurrentBook Function to set current book
 * @param saveToStorage Function to save to storage
 * @returns BookUpdateCallback function
 */
export function createBookUpdateCallback(
  updateBookInState: (book: Book) => void,
  setCurrentBook: (book: Book) => void,
  saveToStorage: () => Promise<void>
): BookUpdateCallback {
  return async (updatedBook: Book) => {
    updateBookInState(updatedBook);
    setCurrentBook(updatedBook);
    await saveToStorage();
  };
}
