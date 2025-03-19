/**
 * State that is saved to Firestore for user persistence
 */
export type BookStoreState = {
  currentBookId: string | null;
  currentChapterId: string | null;
  openChapterIds: string[];
  lastOpenChapterByBookId: Record<string, string[]>; // Map of bookId -> array of last opened chapter IDs
  lastActiveChapterByBookId: Record<string, string>; // Map of bookId -> ID of the last active chapter
};
