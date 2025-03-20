'use client';

import { BookList, CreateBookButton, EditorContent, SidebarHeader } from '@/components/editor';
import { Sidebar } from '@/components/layout';
import { ConfirmationDialog, useThemeValues } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useEditorTracking, useLocalization } from '@/hooks';
import { Book, Chapter } from '@/models';
import { bookOperationsService, dialogService, TranslationFunction } from '@/services';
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

  // Use the tracking hook instead of inline tracking logic
  useEditorTracking(books, currentBook, currentChapter, expandedBookIds);

  const handleFullscreenChange = (fullscreenState: boolean) => {
    editorStateStore.setFullscreen(fullscreenState);
    if (fullscreenState) {
      editorStateStore.setSidebarOpen(false); // Close sidebar when entering fullscreen mode
    }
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
  }, [bookStateStore, uiStateStore, authLoading, user]);

  // Toggle book expansion
  const toggleBookExpand = (bookId: string) => {
    // Close all other books when expanding a book
    if (!uiStateStore.isBookExpanded(bookId)) {
      // Create new object with all books collapsed
      const updatedExpandedState: Record<string, boolean> = {};
      
      // Set all books to collapsed
      books.forEach(book => {
        updatedExpandedState[book.id] = false;
      });
      
      // Set the clicked book to expanded
      updatedExpandedState[bookId] = true;
      
      // Update all book states at once
      Object.entries(updatedExpandedState).forEach(([id, isExpanded]) => {
        uiStateStore.setBookExpanded(id, isExpanded);
      });
    } else {
      // If the book is already expanded, just collapse it
      uiStateStore.setBookExpanded(bookId, false);
    }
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
          <CreateBookButton
            onClick={() =>
              bookOperationsService.createBookWithToast(
                t('editor.placeholders.bookTitle'),
                `${t('editor.newChapter')} 1`,
                t as TranslationFunction
              )
            }
          />

          {/* Use BookList component */}
          {books.length > 0 && (
            <BookList
              books={books}
              currentBookId={currentBook?.id || null}
              currentChapterId={currentChapter?.id || null}
              expandedBookIds={expandedBookIds}
              onToggleExpand={toggleBookExpand}
              onDeleteBook={book => dialogService.openDialog('deleteBook', book)}
              onSwitchBook={async bookId => {
                await bookOperationsService.selectBook(bookId);
                
                // When switching books, expand only the selected book and collapse others
                const updatedExpandedState: Record<string, boolean> = {};
                books.forEach(book => {
                  updatedExpandedState[book.id] = book.id === bookId;
                });
                
                Object.entries(updatedExpandedState).forEach(([id, isExpanded]) => {
                  uiStateStore.setBookExpanded(id, isExpanded);
                });
              }}
              onSwitchChapter={async chapterId => {
                await bookStateStore.selectChapter(chapterId);
                editorStateStore.closeSidebarOnMobile();
              }}
              onDeleteChapter={chapter => dialogService.openDialog('deleteChapter', chapter)}
              onReorderChapters={reorderedIds =>
                chapterOperationsStore.reorderChapters(reorderedIds)
              }
              onCreateChapter={async bookId => {
                if (currentBook?.id !== bookId) {
                  await bookStateStore.selectBook(bookId);
                }
                const chapterTitle = `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`;
                await bookOperationsService.addChapterWithToast(
                  chapterTitle,
                  t as TranslationFunction
                );
                editorStateStore.closeSidebarOnMobile();
              }}
              onCreateSubchapter={async parentChapterId => {
                const parent = bookStateStore.findChapterOrSubchapterById(parentChapterId);
                const parentTitle = parent ? parent.title : '';
                const subchapterCount = parent?.subchapters?.length || 0;
                const subchapterTitle = `${parentTitle} - ${t('editor.subchapter')} ${subchapterCount + 1}`;
                await chapterOperationsStore.createSubchapter(parentChapterId, subchapterTitle);
                editorStateStore.closeSidebarOnMobile();
              }}
              onDeleteSubchapter={subchapterId => {
                const subchapter = bookStateStore.findChapterOrSubchapterById(subchapterId);
                if (subchapter) {
                  dialogService.openDialog('deleteSubchapter', subchapter);
                }
                return Promise.resolve();
              }}
              onReorderSubchapters={async (parentChapterId, reorderedIds) => {
                await chapterOperationsStore.reorderSubchapters(parentChapterId, reorderedIds);
              }}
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
        onConfirm={async () => {
          const book = dialogService.getDialogData<Book>('deleteBook');
          if (!book) return;
          await bookOperationsService.deleteBookWithToast(book.id, t as TranslationFunction);
          dialogService.closeDialog('deleteBook');
        }}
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
        onConfirm={async () => {
          const chapter = dialogService.getDialogData<Chapter>('deleteChapter');
          if (!chapter) return;
          await bookOperationsService.deleteChapterWithToast(chapter.id, t as TranslationFunction);
          dialogService.closeDialog('deleteChapter');
        }}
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
        onConfirm={async () => {
          const subchapter = dialogService.getDialogData<Chapter>('deleteSubchapter');
          if (!subchapter) return;
          await chapterOperationsStore.deleteSubchapter(subchapter.id);
          dialogService.closeDialog('deleteSubchapter');
        }}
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
