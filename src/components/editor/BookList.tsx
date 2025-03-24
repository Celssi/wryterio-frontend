'use client';

import { BookItem, SortableChapterList } from '@/components/ui/cards';
import { useThemeValues } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
import { Book, Chapter } from '@/models';
import { Badge, Box, Button, Flex, Separator, Text, VStack } from '@chakra-ui/react';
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
  onSwitchBook: (bookId: string) => Promise<void>;
  onToggleExpand: (bookId: string) => void;
  onDeleteBook: (book: Book) => void;
  onSwitchChapter: (chapterId: string) => Promise<void>;
  onDeleteChapter: (chapter: Chapter) => void;
  onReorderChapters: (reorderedIds: string[]) => Promise<void>;
  onCreateChapter: (bookId: string) => Promise<void>;
  onCreateSubchapter?: (parentChapterId: string) => Promise<void>;
  onDeleteSubchapter?: (subchapterId: string) => Promise<void>;
  onReorderSubchapters?: (parentChapterId: string, reorderedIds: string[]) => Promise<void>;
}

export const BookList = observer(
  ({
    books,
    currentBookId,
    currentChapterId,
    expandedBookIds,
    onSwitchBook,
    onToggleExpand,
    onDeleteBook,
    onSwitchChapter,
    onDeleteChapter,
    onReorderChapters,
    onCreateChapter,
    onCreateSubchapter,
    onDeleteSubchapter,
    onReorderSubchapters,
  }: BookListProps) => {
    const { colors } = useThemeValues();
    const { t } = useLocalization();

    if (books.length === 0) {
      return null;
    }

    return (
      <>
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
          <Badge
            bg={colors.featureIconBg}
            color={colors.iconColor}
            fontSize="xs"
            px={2}
            py={1}
            borderRadius="full"
            letterSpacing="0.5px"
          >
            {books.length}
          </Badge>
        </Flex>

        <VStack align="stretch" gap={2} mt={2}>
          {books.map((book, index) => (
            <React.Fragment key={book.id}>
              {index > 0 && <Separator my={2} borderColor={colors.inputBorderColor} />}
              <BookItem
                id={book.id}
                title={book.title}
                isActive={currentBookId === book.id}
                isExpanded={expandedBookIds[book.id] || false}
                onSelect={onSwitchBook}
                onToggleExpand={onToggleExpand}
                onDelete={() => onDeleteBook(book)}
              >
                <SortableChapterList
                  chapters={book.chapters}
                  currentChapterId={currentChapterId}
                  onChapterSelectAction={onSwitchChapter}
                  onChapterDeleteAction={chapterId => {
                    const chapter = book.chapters.find(c => c.id === chapterId);
                    if (chapter) {
                      onDeleteChapter(chapter);
                    }
                  }}
                  onChaptersReorderAction={reorderedIds => onReorderChapters(reorderedIds)}
                  onCreateSubchapterAction={onCreateSubchapter}
                  onSubchapterSelectAction={onSwitchChapter}
                  onSubchapterDeleteAction={onDeleteSubchapter}
                  onSubchaptersReorderAction={onReorderSubchapters}
                />

                <Box textAlign="center" mt={2} px={2}>
                  <Button
                    size="sm"
                    variant="ghost"
                    w="full"
                    onClick={() => onCreateChapter(book.id)}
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
