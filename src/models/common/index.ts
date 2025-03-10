/**
 * Common Utility Types
 *
 * This file contains utility type definitions that are used across the application.
 */

import { ReactNode } from 'react';

/**
 * Utility type for components that accept children
 */
export type WithChildren<T = object> = T & { children: ReactNode };
