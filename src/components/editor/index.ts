// Export components that are used directly from this index
// Based on usage in src/app/editor/page.tsx and other direct imports
export * from './BookList';
export * from './BookHeader';
export * from './BookMetadata';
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
