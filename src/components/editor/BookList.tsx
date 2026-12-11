'use client';

import { BookItem, SortableChapterList } from '@/components/ui/cards';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { dialogService } from '@/services';
import { TranslationFunction } from '@/services/toastService';
import {
  bookStateStore,
  useBookListStore,
  useChapterOperationsStore,
  useEditorStateStore,
} from '@/stores';
import { Box, Button, Flex, VStack } from '@chakra-ui/react';
import { Plus } from 'lucide-react';
import { observer } from 'mobx-react';
import React from 'react';

/**
 * Displays a list of books with expandable chapter lists
 */
interface BookListProps {
  books: Book[];
  currentBookId: string | null;
  currentChapterId: string | null;
  expandedBookIds: Record<string, boolean>;
  onAfterBookSelect?: () => void;
  /** When true, skip the "Your books" heading (shown elsewhere, e.g. drawer header). */
}

export const BookList = observer(
  ({
    books,
    currentBookId,
    currentChapterId,
    expandedBookIds,
    onAfterBookSelect,
  }: BookListProps) => {
    const { t } = useLocalization();
    const bookListStore = useBookListStore();
    const chapterOperationsStore = useChapterOperationsStore();
    const editorStateStore = useEditorStateStore();

    const handleBookSelect = async (bookId: string) => {
      await bookListStore.switchBook(bookId);
      onAfterBookSelect?.();
    };

    if (books.length === 0) {
      return null;
    }

    return (
      <>
        <VStack align="stretch" gap={1}>
          {books.map(book => (
            <React.Fragment key={book.id}>
              <BookItem
                id={book.id}
                title={book.title}
                isActive={currentBookId === book.id}
                isExpanded={expandedBookIds[book.id] || false}
                onSelect={handleBookSelect}
                onToggleExpand={bookListStore.toggleBookExpand}
                onDelete={() => dialogService.openDialog('deleteBook', book)}
                chapters={book.chapters}
                targetWordCount={book.targetWordCount}
                coverImageUrl={book.coverImageUrl}
              >
                <SortableChapterList
                  chapters={book.chapters}
                  currentChapterId={currentChapterId}
                  onChapterSelectAction={bookListStore.switchChapter}
                  onChapterDeleteAction={chapterId => {
                    const chapter = book.chapters.find(c => c.id === chapterId);
                    if (chapter) {
                      dialogService.openDialog('deleteChapter', chapter);
                    }
                  }}
                  onChapterDuplicateAction={async chapterId => {
                    if (bookStateStore.currentBook?.id !== book.id) {
                      await bookStateStore.selectBook(book.id);
                    }
                    await chapterOperationsStore.duplicateChapter(chapterId);
                    editorStateStore.closeNavigationPanel();
                  }}
                  onChaptersReorderAction={reorderedIds =>
                    chapterOperationsStore.reorderChapters(reorderedIds)
                  }
                />

                <Box textAlign="center" mt={2} px={2}>
                  <Button
                    size="sm"
                    variant="ghost"
                    w="full"
                    onClick={() => bookListStore.createChapter(book.id, t as TranslationFunction)}
                  >
                    <Flex align="center">
                      <Plus size={14} style={{ marginRight: '8px' }} />
                      {t('editor.addChapter')}
                    </Flex>
                  </Button>
                </Box>
              </BookItem>
            </React.Fragment>
          ))}
        </VStack>
      </>
    );
  }
);
