'use client';

import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookStateStore, useUIStateStore } from '@/stores';
import { Box, Flex, Spinner, Text } from '@chakra-ui/react';
import { observer } from 'mobx-react-lite';

import { BookList } from './BookList';

/**
 * Scrollable books and chapters tree for the editor navigation popover/drawer.
 */
export const EditorNavigationPanelBody = observer(() => {
  const bookStateStore = useBookStateStore();
  const uiStateStore = useUIStateStore();
  const { books, currentBook, currentChapter, isLoading, initialized } = bookStateStore;
  const { expandedBookIds } = uiStateStore;
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <Box
      overflowY="auto"
      overflowX="hidden"
      maxH={{ base: 'calc(100vh - 7rem)', md: 'min(70vh, 560px)' }}
      pr={1}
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
    >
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
  );
});
