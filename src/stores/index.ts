'use client';

import { createContext, useContext } from 'react';

import { bookStore, BookStore } from './bookStore';
import { EditorStateStore } from './editorStateStore';
import { LanguageStore } from './languageStore';
import { UIStateStore } from './uiStateStore';

/**
 * Root store interface
 */
export interface RootStore {
  bookStore: BookStore;
  languageStore: LanguageStore;
  editorStateStore: EditorStateStore;
  uiStateStore: UIStateStore;
}

/**
 * Root store containing all application stores
 */
export const rootStore: RootStore = {
  bookStore,
  languageStore: new LanguageStore(),
  editorStateStore: new EditorStateStore(),
  uiStateStore: new UIStateStore(),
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
 * Hook to use the book store
 */
export function useBookStore(): BookStore {
  const { bookStore } = useStores();
  return bookStore;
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

// Export individual stores
export * from './bookStore';
export * from './languageStore';
export * from './editorStateStore';
export * from './uiStateStore';
