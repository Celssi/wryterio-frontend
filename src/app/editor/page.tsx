'use client';

import {
  BookList,
  CreateBookButton,
  EditorContent,
  ImportBookButton,
  ImportModal,
  SidebarHeader,
} from '@/components/editor';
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
import { Box, Flex, Spinner, Text, VStack } from '@chakra-ui/react';
import { Menu } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import React, { RefObject, useEffect, useRef, useState } from 'react';

const EditorPage = observer(() => {
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const editorStateStore = useEditorStateStore();
  const uiStateStore = useUIStateStore();
  const { books, currentBook, currentChapter, isLoading, initialized } = bookStateStore;

  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  // Use UI store for expanded books instead of local state
  const { expandedBookIds } = uiStateStore;

  // Use editor state for sidebar and fullscreen instead of local state
  const { isSidebarOpen, isBookMetadataVisible } = editorStateStore;

  // Use dialog service instead of local state
  const isDeleteBookDialogOpen = dialogService.isDialogOpen('deleteBook');
  const isDeleteChapterDialogOpen = dialogService.isDialogOpen('deleteChapter');
  const isDeleteSubchapterDialogOpen = dialogService.isDialogOpen('deleteSubchapter');
  const bookToDelete = dialogService.getDialogData<Book>('deleteBook');
  const chapterToDelete = dialogService.getDialogData<Chapter>('deleteChapter');
  const subchapterToDelete = dialogService.getDialogData<Chapter>('deleteSubchapter');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  const { user, loading: authLoading } = useAuth();

  // State for import modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Use the tracking hook instead of inline tracking logic
  useEditorTracking(books, currentBook, currentChapter, expandedBookIds);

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
        top="0.6rem"
        left="0.5rem"
        zIndex={100}
        cursor="pointer"
        onClick={editorStateStore.toggleSidebar}
      >
        <Menu size={36} />
      </Box>

      {/* Main content area */}
      <Sidebar isOpen={isSidebarOpen} onClose={editorStateStore.toggleSidebar} h="100%">
        {/* Use SidebarHeader component */}
        <SidebarHeader />

        <VStack align="stretch" gap={6} flexShrink={0}>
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

          {/* Import Book Button */}
          <ImportBookButton onClick={() => setIsImportModalOpen(true)} />
        </VStack>

        {/* Scrollable BookList section */}
        <Box
          flex="1"
          overflowY="auto"
          overflowX="hidden"
          mt={6}
          css={{
            '&::-webkit-scrollbar': {
              width: '4px',
            },
            '&::-webkit-scrollbar-track': {
              width: '6px',
              background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              background: colors.scrollbarThumbBg,
              borderRadius: '24px',
            },
          }}
          pr={1}
        >
          {/* Loading state when books are being fetched */}
          {isLoading && !initialized ? (
            <Flex align="center" gap={2} p={4} color={colors.textColor}>
              <Spinner size="sm" />
              <Text fontSize="sm">{t('editor.loadingBooks')}</Text>
            </Flex>
          ) : (
            books.length > 0 && (
              <BookList
                books={books}
                currentBookId={currentBook?.id || null}
                currentChapterId={currentChapter?.id || null}
                expandedBookIds={expandedBookIds}
              />
            )
          )}
        </Box>
      </Sidebar>

      {/* Editor content area */}
      <Box flex={1} position="relative" overflow="hidden">
        <EditorContent />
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

      {/* Import Book Modal */}
      <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
    </Flex>
  );
});

export default EditorPage;
