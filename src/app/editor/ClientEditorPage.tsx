'use client';

import { EditorContent, ImportModal } from '@/components/editor';
import { ConfirmationDialog, useThemeValues } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalization } from '@/hooks';
import { forgetWriting, rememberWriting } from '@/lib/resumeWriting';
import { Book, Chapter } from '@/models';
import { bookOperationsService, dialogService, TranslationFunction } from '@/services';
import { useBookStateStore, useUIStateStore } from '@/stores';
import { Box, Flex } from '@chakra-ui/react';
import { observer } from 'mobx-react-lite';
import React, { RefObject, useEffect, useRef, useState } from 'react';

export const ClientEditorPage = observer(() => {
  const bookStateStore = useBookStateStore();
  const uiStateStore = useUIStateStore();

  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  const isDeleteBookDialogOpen = dialogService.isDialogOpen('deleteBook');
  const isDeleteChapterDialogOpen = dialogService.isDialogOpen('deleteChapter');
  const bookToDelete = dialogService.getDialogData<Book>('deleteBook');
  const chapterToDelete = dialogService.getDialogData<Chapter>('deleteChapter');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  const { user, loading: authLoading } = useAuth();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  useEffect(() => {
    if (bookStateStore.currentChapter) rememberWriting();
  }, [bookStateStore.currentChapter]);

  useEffect(() => {
    let unloading = false;
    const onPageHide = () => {
      unloading = true;
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      if (!unloading) forgetWriting();
    };
  }, []);

  const initializedForUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    const uid = user?.uid ?? null;
    if (!uid) {
      initializedForUidRef.current = null;
      return;
    }
    // Re-running initialize() reloads book state from Firestore and can
    // overwrite a book the user just selected (e.g. after an auth refresh).
    if (initializedForUidRef.current === uid && bookStateStore.initialized) {
      return;
    }
    initializedForUidRef.current = uid;

    const initializeBooks = async () => {
      await bookStateStore.initialize();

      if (bookStateStore.currentBook) {
        const expandedState = Object.fromEntries(
          bookStateStore.books.map(book => [book.id, book.id === bookStateStore.currentBook?.id])
        );
        Object.entries(expandedState).forEach(([bookId, isExpanded]) => {
          uiStateStore.setBookExpanded(bookId, isExpanded);
        });
      }
    };

    void initializeBooks();
  }, [bookStateStore, uiStateStore, authLoading, user?.uid]);

  return (
    <Flex
      flex={1}
      minH={0}
      h="100%"
      overflow="hidden"
      bg={colors.bgColor}
      position="relative"
      backgroundImage={elementStyles.backgroundGradient}
    >
      <Box flex={1} position="relative" minH={0} minW={0} overflow="hidden" w="100%">
        <EditorContent onOpenImport={() => setIsImportModalOpen(true)} />
      </Box>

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

      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentBook={bookStateStore.currentBook}
      />
    </Flex>
  );
});
