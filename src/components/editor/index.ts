// Export components that are used directly from this index
// Based on usage in src/app/editor/page.tsx and other direct imports
export * from './BookList';
export * from './BookHeader';
export * from './ChapterEditor';
export * from './ChapterMetadata';
export * from './CreateBookButton';
export * from './DangerModeModal';
export * from './EditorContent';
export * from './EditorControls';
export * from './EditorTabs';
export * from './EmptyChapterState';
export * from './EmptyStateContainer';
export * from './SidebarHeader';
export * from './WordCountIndicator';
export * from './TiptapEditor';

// Components also required for imports from @/components
export { EditorControls } from './EditorControls';
export { EmptyStateContainer } from './EmptyStateContainer';

// Components below are imported directly within other components and don't need to be in the index
// EditorTabs - imported directly in EditorContent
// WordCountIndicator - imported directly in EditorContent
// EditorHeader - imported directly in EditorContent
