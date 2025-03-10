import { createContext, useContext } from 'react';
import { bookStore, BookStore } from './bookStore';

/**
 * Root store interface
 */
export interface RootStore {
  bookStore: BookStore;
  // Add other stores here as needed
}

/**
 * Root store containing all application stores
 */
export const rootStore: RootStore = {
  bookStore,
  // Add other store instances here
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

// Export individual stores
export * from './bookStore';
