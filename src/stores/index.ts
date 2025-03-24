'use client';

import { createContext, useContext } from 'react';

import { bookListStore } from './bookListStore';
import { bookMetadataStore, BookMetadataStore } from './bookMetadataStore';
import { bookOperationsStore, BookOperationsStore } from './bookOperationsStore';
import { bookStateStore, BookStateStore } from './bookStateStore';
import { chapterOperationsStore, ChapterOperationsStore } from './chapterOperationsStore';
import { EditorStateStore } from './editorStateStore';
import { LanguageStore } from './languageStore';
import { UIStateStore } from './uiStateStore';

/**
 * Root store interface
 */
export interface RootStore {
  bookStateStore: BookStateStore;
  bookOperationsStore: BookOperationsStore;
  chapterOperationsStore: ChapterOperationsStore;
  languageStore: LanguageStore;
  editorStateStore: EditorStateStore;
  uiStateStore: UIStateStore;
  bookMetadataStore: BookMetadataStore;
}

/**
 * Root store containing all application stores
 */
export const rootStore: RootStore = {
  bookStateStore,
  bookOperationsStore,
  chapterOperationsStore,
  languageStore: new LanguageStore(),
  editorStateStore: new EditorStateStore(),
  uiStateStore: new UIStateStore(),
  bookMetadataStore,
};

/**
 * React context for providing stores
 */
export const StoreContext = createContext<RootStore | null>(null);

/**
 * Hook to use stores in components
 */
export function useStores(): RootStore {
  const context = useContext(StoreContext);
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
