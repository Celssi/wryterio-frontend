'use client';

import { createContext, use } from 'react';

import { bookListStore } from './bookListStore';
import { BookMetadataStore } from './bookMetadataStore';
import { BookOperationsStore } from './bookOperationsStore';
import { BookStateStore } from './bookStateStore';
import { ChapterOperationsStore } from './chapterOperationsStore';
import { EditorStateStore } from './editorStateStore';
import { RootStore, rootStore } from './rootStore';
import { UIStateStore } from './uiStateStore';

export type { RootStore };
export { rootStore };

/**
 * React context for providing stores
 */
export const StoreContext = createContext<RootStore | null>(null);

/**
 * Hook to use stores in components
 */
export function useStores(): RootStore {
  const context = use(StoreContext);
  if (context === null) {
    throw new Error('useStores must be used within a StoreProvider');
  }
  return context;
}

/**
 * Hook to use the book state store
 */
export function useBookStateStore(): BookStateStore {
  const { bookStateStore } = useStores();
  return bookStateStore;
}

/**
 * Hook to use the book operations store
 */
export function useBookOperationsStore(): BookOperationsStore {
  const { bookOperationsStore } = useStores();
  return bookOperationsStore;
}

/**
 * Hook to use the chapter operations store
 */
export function useChapterOperationsStore(): ChapterOperationsStore {
  const { chapterOperationsStore } = useStores();
  return chapterOperationsStore;
}

/**
 * Hook to use the editor state store
 */
export function useEditorStateStore(): EditorStateStore {
  const { editorStateStore } = useStores();
  return editorStateStore;
}

/**
 * Hook to use the UI state store
 */
export function useUIStateStore(): UIStateStore {
  const { uiStateStore } = useStores();
  return uiStateStore;
}

/**
 * Hook to use the book metadata store
 */
export function useBookMetadataStore(): BookMetadataStore {
  const { bookMetadataStore } = useStores();
  return bookMetadataStore;
}

/**
 * Hook to use the book list store
 */
export const useBookListStore = () => {
  return bookListStore;
};

// Export individual stores
export * from './bookStateStore';
export * from './bookOperationsStore';
export * from './chapterOperationsStore';
export * from './languageStore';
export * from './editorStateStore';
export * from './uiStateStore';
