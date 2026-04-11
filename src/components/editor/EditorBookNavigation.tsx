'use client';

import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookStateStore, useUIStateStore } from '@/stores';
import { Box, Flex, Spinner, Text } from '@chakra-ui/react';
import { observer } from 'mobx-react-lite';

import { BookList } from './BookList';

export interface EditorNavigationPanelBodyProps {
  /** Called after a book is selected (e.g. close mobile drawer). */
  onAfterBookSelect?: () => void;
  /** Hide list heading when the title is rendered in the parent (e.g. drawer chrome). */
  hideYourBooksHeading?: boolean;
}

/**
 * Scrollable books and chapters tree for the editor navigation popover/drawer.
 */
export const EditorNavigationPanelBody = observer(
  ({ onAfterBookSelect, hideYourBooksHeading = false }: EditorNavigationPanelBodyProps = {}) => {
    const bookStateStore = useBookStateStore();
    const uiStateStore = useUIStateStore();
    const { books, currentBook, currentChapter, isLoading, initialized } = bookStateStore;
    const { expandedBookIds } = uiStateStore;
    const { colors } = useThemeValues();
    const { t } = useLocalization();

    return (
      <Box
        flex={{ base: '1 1 auto', md: 'unset' }}
        minH={{ base: 0, md: undefined }}
        h={{ base: '100%', md: 'auto' }}
        maxH={{ md: 'min(70vh, 560px)' }}
        overflowY="auto"
        overflowX="hidden"
        pr={1}
        pb={{ base: 'env(safe-area-inset-bottom, 0px)', md: undefined }}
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
              onAfterBookSelect={onAfterBookSelect}
              hideYourBooksHeading={hideYourBooksHeading}
            />
          )
        )}
      </Box>
    );
  }
);
