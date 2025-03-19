'use client';

import { BookList, CreateBookButton, EditorContent, SidebarHeader } from '@/components/editor';
import { Sidebar } from '@/components/layout';
import { ConfirmationDialog, useThemeValues } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalization, useToast } from '@/hooks';
import { Book, Chapter } from '@/models';
import {
  bookOperationsService,
  dialogService,
  loggingService,
  TranslationFunction,
} from '@/services';
import {
  useBookStateStore,
  useChapterOperationsStore,
  useEditorStateStore,
  useUIStateStore,
} from '@/stores';
import { Box, Flex, VStack } from '@chakra-ui/react';
import { Menu } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import React, { RefObject, useEffect, useRef } from 'react';

const EditorPage = observer(() => {
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const editorStateStore = useEditorStateStore();
  const uiStateStore = useUIStateStore();
  const { books, currentBook, currentChapter } = bookStateStore;

  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();
  const toast = useToast();

  // Use UI store for expanded books instead of local state
  const { expandedBookIds } = uiStateStore;

  // Use editor state for sidebar and fullscreen instead of local state
  const { isSidebarOpen } = editorStateStore;

  // Use dialog service instead of local state
  const isDeleteBookDialogOpen = dialogService.isDialogOpen('deleteBook');
  const isDeleteChapterDialogOpen = dialogService.isDialogOpen('deleteChapter');
  const isDeleteSubchapterDialogOpen = dialogService.isDialogOpen('deleteSubchapter');
  const bookToDelete = dialogService.getDialogData<Book>('deleteBook');
  const chapterToDelete = dialogService.getDialogData<Chapter>('deleteChapter');
  const subchapterToDelete = dialogService.getDialogData<Chapter>('deleteSubchapter');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  const { user, loading: authLoading } = useAuth();

  // Track editor page load
  useEffect(() => {
    loggingService.trackUserFlow('/editor', {
      bookCount: books.length,
      hasCurrentBook: !!currentBook,
      hasCurrentChapter: !!currentChapter,
    });

    // Track initial state metrics
    if (books.length > 0) {
      loggingService.trackFeatureUsage('editor', 'page_loaded', {
        bookCount: books.length,
        chapterCount: books.reduce((count, book) => count + book.chapters.length, 0),
        expandedBookCount: Object.keys(expandedBookIds).filter(id => expandedBookIds[id]).length,
      });
    }
  }, [books, currentBook, currentChapter, expandedBookIds]);

  // Track changes to current book and chapter
  useEffect(() => {
    if (currentBook) {
      loggingService.trackFeatureUsage('editor', 'book_selected', {
        bookId: currentBook.id,
        bookTitle: currentBook.title,
        chapterCount: currentBook.chapters.length,
      });
    }
  }, [currentBook, currentBook?.id]);

  useEffect(() => {
    if (currentChapter) {
      loggingService.trackFeatureUsage('editor', 'chapter_selected', {
        chapterId: currentChapter.id,
        chapterTitle: currentChapter.title,
        hasParent: !!currentChapter.parentId,
      });
    }
  }, [currentBook, currentChapter?.id]);

  const handleFullscreenChange = (fullscreenState: boolean) => {
    editorStateStore.setFullscreen(fullscreenState);
    if (fullscreenState) {
      editorStateStore.setSidebarOpen(false); // Close sidebar when entering fullscreen mode
    }
  };

  const handleDeleteChapter = async () => {
    const chapter = dialogService.getDialogData<Chapter>('deleteChapter');
    if (!chapter) return;

    // Use BookOperationsService
    await bookOperationsService.deleteChapterWithToast(chapter.id, t as TranslationFunction);
    dialogService.closeDialog('deleteChapter');
  };

  const createNewChapter = async (bookId: string) => {
    if (currentBook?.id !== bookId) {
      await bookStateStore.selectBook(bookId);
    }

    // Use BookOperationsService
    const chapterTitle = `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`;
    await bookOperationsService.addChapterWithToast(chapterTitle, t as TranslationFunction);
    editorStateStore.closeSidebarOnMobile();
  };

  // Load books from Firestore or localStorage on component mount
  useEffect(() => {
    const initializeBooks = async () => {
      await bookStateStore.initialize();

      // Set the current book to be expanded
      if (bookStateStore.currentBook) {
        const expandedState = Object.fromEntries(
          bookStateStore.books.map(book => [book.id, book.id === bookStateStore.currentBook?.id])
        );
        Object.entries(expandedState).forEach(([bookId, isExpanded]) => {
          uiStateStore.setBookExpanded(bookId, isExpanded);
        });
      }
    };

    // Only initialize after auth state is determined
    if (!authLoading) {
      initializeBooks();
    }
  }, [bookStateStore, uiStateStore, authLoading, user]); // Added user as dependency to reinitialize when user changes

  // Create a new book - use BookOperationsService
  const createNewBook = async () => {
    await bookOperationsService.createBookWithToast(
      t('editor.placeholders.bookTitle'),
      `${t('editor.newChapter')} 1`,
      t as TranslationFunction
    );
    editorStateStore.closeSidebarOnMobile();

    // Set only the new book to be expanded - needs to happen after the book is created
    const newBook = bookStateStore.currentBook;
    if (newBook) {
      books.concat([newBook]).forEach(book => {
        uiStateStore.setBookExpanded(book.id, book.id === newBook.id);
      });
    }
  };

  // Toggle book expansion
  const toggleBookExpand = (bookId: string) => {
    // If the book is already expanded, collapse it
    // If not, collapse all others and expand this one
    const isCurrentlyExpanded = uiStateStore.isBookExpanded(bookId);

    // Simply toggle the expansion state without additional logic
    uiStateStore.setBookExpanded(bookId, !isCurrentlyExpanded);
  };

  const switchBook = async (bookId: string) => {
    // Check if we're selecting the already selected book
    if (bookId === currentBook?.id) {
      return;
    }

    // Use BookOperationsService to select the book
    await bookOperationsService.selectBook(bookId);

    // When selecting a different book, expand it and collapse others
    books.forEach(book => {
      uiStateStore.setBookExpanded(book.id, book.id === bookId);
    });
  };

  const switchChapter = async (chapterId: string) => {
    await bookStateStore.selectChapter(chapterId);
    editorStateStore.closeSidebarOnMobile();
  };

  // Create a new subchapter for a parent chapter
  const createSubchapter = async (parentChapterId: string) => {
    const parent = bookStateStore.findChapterOrSubchapterById(parentChapterId);
    const parentTitle = parent ? parent.title : '';
    const subchapterCount = parent?.subchapters?.length || 0;

    // Generate a title based on the parent chapter
    const subchapterTitle = `${parentTitle} - ${t('editor.subchapter')} ${subchapterCount + 1}`;

    try {
      // Create the subchapter
      await chapterOperationsStore.createSubchapter(parentChapterId, subchapterTitle);

      // Show success toast
      const toastData = t.raw('editor.toasts.subchapterCreated') as {
        title: string;
        message: string;
      };
      toast.success(
        toastData.title || 'Subchapter Created',
        toastData.message || 'New subchapter has been added'
      );

      // Auto-close the mobile sidebar
      editorStateStore.closeSidebarOnMobile();
    } catch (error) {
      console.error('Failed to create subchapter:', error);
      toast.error('Error', 'Failed to create subchapter');
    }
  };

  // Delete a subchapter with confirmation dialog
  const handleDeleteSubchapter = async () => {
    const subchapter = dialogService.getDialogData<Chapter>('deleteSubchapter');
    if (!subchapter) return;

    try {
      await chapterOperationsStore.deleteSubchapter(subchapter.id);

      // Show success toast
      const toastData = t.raw('editor.toasts.subchapterDeleted') as {
        title: string;
        message: string;
      };
      toast.success(
        toastData.title || 'Subchapter Deleted',
        toastData.message || 'The subchapter has been removed'
      );

      // Close the dialog
      dialogService.closeDialog('deleteSubchapter');
    } catch (error) {
      console.error('Failed to delete subchapter:', error);
      toast.error('Error', 'Failed to delete subchapter');
    }
  };

  // Reorder subchapters within a parent chapter
  const reorderSubchapters = async (parentChapterId: string, reorderedIds: string[]) => {
    try {
      await chapterOperationsStore.reorderSubchapters(parentChapterId, reorderedIds);
    } catch (error) {
      console.error('Failed to reorder subchapters:', error);
      toast.error('Error', 'Failed to reorder subchapters');
    }
  };

  const handleDeleteBook = async () => {
    const book = dialogService.getDialogData<Book>('deleteBook');
    if (!book) return;

    // Use BookOperationsService
    await bookOperationsService.deleteBookWithToast(book.id, t as TranslationFunction);
    dialogService.closeDialog('deleteBook');
  };

  return (
    <Flex
      h="100vh"
      overflow="hidden"
      bg={colors.bgColor}
      position="relative"
      backgroundImage={elementStyles.backgroundGradient}
    >
      {/* Mobile burger menu */}
      <Box
        display={{ base: 'flex', md: 'none' }}
        position="absolute"
        top="1.1rem"
        left="1rem"
        zIndex={100}
        cursor="pointer"
        onClick={editorStateStore.toggleSidebar}
      >
        <Menu size={36} />
      </Box>

      {/* Main content area */}
      <Sidebar isOpen={isSidebarOpen} onClose={editorStateStore.toggleSidebar} h="100vh">
        {/* Use SidebarHeader component */}
        <SidebarHeader />

        <VStack align="stretch" gap={6} h="calc(100% - 70px)">
          {/* Use CreateBookButton component */}
          <CreateBookButton onClick={createNewBook} />

          {/* Use BookList component */}
          {books.length > 0 && (
            <BookList
              books={books}
              currentBookId={currentBook?.id || null}
              currentChapterId={currentChapter?.id || null}
              expandedBookIds={expandedBookIds}
              onToggleExpand={toggleBookExpand}
              onDeleteBook={book => dialogService.openDialog('deleteBook', book)}
              onSwitchBook={switchBook}
              onSwitchChapter={switchChapter}
              onDeleteChapter={chapter => dialogService.openDialog('deleteChapter', chapter)}
              onReorderChapters={reorderedIds =>
                chapterOperationsStore.reorderChapters(reorderedIds)
              }
              onCreateChapter={createNewChapter}
              onCreateSubchapter={createSubchapter}
              onDeleteSubchapter={subchapterId => {
                const subchapter = bookStateStore.findChapterOrSubchapterById(subchapterId);
                if (subchapter) {
                  dialogService.openDialog('deleteSubchapter', subchapter);
                }
                return Promise.resolve();
              }}
              onReorderSubchapters={reorderSubchapters}
            />
          )}
        </VStack>
      </Sidebar>

      {/* Editor content area */}
      <Box flex={1} position="relative" overflow="hidden">
        <EditorContent onFullscreenChange={handleFullscreenChange} flex={1} height="100%" />
      </Box>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        isOpen={isDeleteBookDialogOpen}
        onClose={() => dialogService.closeDialog('deleteBook')}
        onConfirm={handleDeleteBook}
        title={t('editor.dialogs.deleteBook.title')}
        message={
          bookToDelete ? t('editor.dialogs.deleteBook.message', { title: bookToDelete.title }) : ''
        }
        confirmButtonText={t('editor.dialogs.deleteBook.confirmButton')}
        additionalMessage={t('editor.dialogs.deleteBook.additionalMessage')}
        cancelRef={cancelRef}
        isDestructive={true}
      />

      <ConfirmationDialog
        isOpen={isDeleteChapterDialogOpen}
        onClose={() => dialogService.closeDialog('deleteChapter')}
        onConfirm={handleDeleteChapter}
        title={t('editor.dialogs.deleteChapter.title')}
        message={
          chapterToDelete
            ? t('editor.dialogs.deleteChapter.message', { title: chapterToDelete.title })
            : ''
        }
        confirmButtonText={t('editor.dialogs.deleteChapter.confirmButton')}
        cancelRef={cancelRef}
        isDestructive={true}
      />

      {/* Subchapter delete confirmation dialog */}
      <ConfirmationDialog
        isOpen={isDeleteSubchapterDialogOpen}
        onClose={() => dialogService.closeDialog('deleteSubchapter')}
        onConfirm={handleDeleteSubchapter}
        title={t('editor.dialogs.deleteSubchapter.title')}
        message={
          subchapterToDelete
            ? t('editor.dialogs.deleteSubchapter.message', { title: subchapterToDelete.title })
            : ''
        }
        confirmButtonText={t('editor.dialogs.deleteSubchapter.confirmButton')}
        cancelRef={cancelRef}
        isDestructive={true}
      />
    </Flex>
  );
});

export default EditorPage;
