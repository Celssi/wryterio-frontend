import { rootStore, StoreContext } from '@/stores';
import React, { ReactNode } from 'react';

interface StoreProviderProps {
  children: ReactNode;
}

/**
 * Provider component that makes the root store available to any nested components
 * that want to connect to the MobX stores.
 */
export const StoreProvider: React.FC<StoreProviderProps> = ({ children }) => {
  return <StoreContext.Provider value={rootStore}>{children}</StoreContext.Provider>;
};
