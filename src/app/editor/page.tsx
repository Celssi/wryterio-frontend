'use client';

import { BookList, CreateBookButton, EditorContent, SidebarHeader } from '@/components/editor';
import { Sidebar } from '@/components/layout';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalization } from '@/hooks/useLocalization';
import { Book, Chapter } from '@/models';
import { bookOperationsService, dialogService, TranslationFunction } from '@/services';
import { useBookStore, useEditorStateStore, useUIStateStore } from '@/stores';
import { Box, Flex, VStack } from '@chakra-ui/react';
import { Menu } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import React, { RefObject, useEffect, useRef } from 'react';

const EditorPage = observer(() => {
  const bookStore = useBookStore();
  const editorStateStore = useEditorStateStore();
  const uiStateStore = useUIStateStore();
  const { books, currentBook, currentChapter } = bookStore;

  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  // Use UI store for expanded books instead of local state
  const { expandedBookIds } = uiStateStore;

  // Use editor state for sidebar and fullscreen instead of local state
  const { isSidebarOpen } = editorStateStore;

  // Use dialog service instead of local state
  const isDeleteBookDialogOpen = dialogService.isDialogOpen('deleteBook');
  const isDeleteChapterDialogOpen = dialogService.isDialogOpen('deleteChapter');
  const bookToDelete = dialogService.getDialogData<Book>('deleteBook');
  const chapterToDelete = dialogService.getDialogData<Chapter>('deleteChapter');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  const { user, loading: authLoading } = useAuth();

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
      await bookStore.selectBook(bookId);
    }

    // Use BookOperationsService
    const chapterTitle = `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`;
    await bookOperationsService.addChapterWithToast(chapterTitle, t as TranslationFunction);
    editorStateStore.closeSidebarOnMobile();
  };

  // Load books from Firestore or localStorage on component mount
  useEffect(() => {
    const initializeBooks = async () => {
      await bookStore.initialize();

      // Set the current book to be expanded
      if (bookStore.currentBook) {
        const expandedState = Object.fromEntries(
          bookStore.books.map(book => [book.id, book.id === bookStore.currentBook?.id])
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
  }, [bookStore, uiStateStore, authLoading, user]); // Added user as dependency to reinitialize when user changes

  // Create a new book - use BookOperationsService
  const createNewBook = async () => {
    await bookOperationsService.createBookWithToast(
      t('editor.placeholders.bookTitle'),
      `${t('editor.newChapter')} 1`,
      t as TranslationFunction
    );
    editorStateStore.closeSidebarOnMobile();

    // Set only the new book to be expanded - needs to happen after the book is created
    const newBook = bookStore.currentBook;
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
    const isReselecting = bookId === currentBook?.id;

    // Use BookOperationsService to select the book
    await bookOperationsService.selectBook(bookId);

    if (isReselecting) {
      // If re-selecting the same book, toggle its expansion state
      const isCurrentlyExpanded = uiStateStore.isBookExpanded(bookId);
      uiStateStore.setBookExpanded(bookId, !isCurrentlyExpanded);
    } else {
      // When selecting a different book, expand it and collapse others
      books.forEach(book => {
        uiStateStore.setBookExpanded(book.id, book.id === bookId);
      });
    }
  };

  const switchChapter = async (chapterId: string) => {
    if (!currentBook) return;
    await bookStore.selectChapter(chapterId);
    editorStateStore.closeSidebarOnMobile();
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
      {/* Decorative elements */}
      <Box {...elementStyles.accentGlow} />
      <Box {...elementStyles.secondaryGlow} />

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
              onSwitchBook={switchBook}
              onToggleExpand={toggleBookExpand}
              onDeleteBook={book => dialogService.openDialog('deleteBook', book)}
              onSwitchChapter={switchChapter}
              onDeleteChapter={chapter => dialogService.openDialog('deleteChapter', chapter)}
              onReorderChapters={(bookId, reorderedIds) => bookStore.reorderChapters(reorderedIds)}
              onCreateChapter={createNewChapter}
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
    </Flex>
  );
});

export default EditorPage;
