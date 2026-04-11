'use client';

import { BookItem, SortableChapterList } from '@/components/ui/cards';
import { useThemeValues } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { dialogService } from '@/services';
import { TranslationFunction } from '@/services/toastService';
import { useBookListStore, useChapterOperationsStore } from '@/stores';
import { Box, Button, Flex, Separator, Text, VStack } from '@chakra-ui/react';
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
  hideYourBooksHeading?: boolean;
}

export const BookList = observer(
  ({
    books,
    currentBookId,
    currentChapterId,
    expandedBookIds,
    onAfterBookSelect,
    hideYourBooksHeading = false,
  }: BookListProps) => {
    const { colors } = useThemeValues();
    const { t } = useLocalization();
    const bookListStore = useBookListStore();
    const chapterOperationsStore = useChapterOperationsStore();

    const handleBookSelect = async (bookId: string) => {
      await bookListStore.switchBook(bookId);
      onAfterBookSelect?.();
    };

    if (books.length === 0) {
      return null;
    }

    return (
      <>
        {!hideYourBooksHeading && (
          <Flex align="center" mt={2}>
            <Text
              fontWeight="bold"
              fontSize="md"
              color={colors.secondaryAccent}
              letterSpacing="wide"
              textTransform="uppercase"
              flexShrink={0}
            >
              {t('editor.yourBooks')}
            </Text>
            <Box flex="1" height="1px" bgGradient={colors.accentGradient} ml={3} />
          </Flex>
        )}

        <VStack align="stretch" gap={2} mt={hideYourBooksHeading ? 0 : 2}>
          {books.map((book, index) => (
            <React.Fragment key={book.id}>
              {index > 0 && <Separator my={2} borderColor={colors.inputBorderColor} />}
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
