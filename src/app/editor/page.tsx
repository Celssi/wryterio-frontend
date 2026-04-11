'use client';

import { EditorContent, ImportModal } from '@/components/editor';
import { ConfirmationDialog, useThemeValues } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useEditorTracking, useLocalization } from '@/hooks';
import { Book, Chapter } from '@/models';
import { bookOperationsService, dialogService, TranslationFunction } from '@/services';
import { useBookStateStore, useUIStateStore } from '@/stores';
import { Box, Flex } from '@chakra-ui/react';
import { observer } from 'mobx-react-lite';
import React, { RefObject, useEffect, useRef, useState } from 'react';

const EditorPage = observer(() => {
  const bookStateStore = useBookStateStore();
  const uiStateStore = useUIStateStore();
  const { books, currentBook, currentChapter } = bookStateStore;

  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  const { expandedBookIds } = uiStateStore;

  const isDeleteBookDialogOpen = dialogService.isDialogOpen('deleteBook');
  const isDeleteChapterDialogOpen = dialogService.isDialogOpen('deleteChapter');
  const bookToDelete = dialogService.getDialogData<Book>('deleteBook');
  const chapterToDelete = dialogService.getDialogData<Chapter>('deleteChapter');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  const { user, loading: authLoading } = useAuth();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  useEditorTracking(books, currentBook, currentChapter, expandedBookIds);

  useEffect(() => {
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

    if (!authLoading) {
      initializeBooks();
    }
  }, [bookStateStore, uiStateStore, authLoading, user]);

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
      <Box flex={1} position="relative" minH={0} overflow="hidden" w="100%">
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

      <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
    </Flex>
  );
});

export default EditorPage;
