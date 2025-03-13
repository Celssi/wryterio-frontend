// Export components that are used directly from this index
// Based on usage in src/app/editor/page.tsx and other direct imports
export { EditorContent } from './EditorContent';
export { SidebarHeader } from './SidebarHeader';
export { CreateBookButton } from './CreateBookButton';
export { BookList } from './BookList';
export { DangerModeModal } from './DangerModeModal';

// Components also required for imports from @/components
export { EditorControls } from './EditorControls';
export { EmptyStateContainer } from './EmptyStateContainer';

// Components below are imported directly within other components and don't need to be in the index
// EditorTabs - imported directly in EditorContent
// WordCountIndicator - imported directly in EditorContent
// EditorHeader - imported directly in EditorContent
