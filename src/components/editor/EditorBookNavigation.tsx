'use client';

import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookStateStore, useUIStateStore } from '@/stores';
import { Box, Input, InputGroup, Skeleton, Stack, Text } from '@chakra-ui/react';
import { Search } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { useId, useState } from 'react';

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
    const [query, setQuery] = useState('');
    const searchId = useId();
    const needle = query.trim().toLocaleLowerCase();
    const visibleBooks = needle
      ? books.filter(
          book =>
            book.title.toLocaleLowerCase().includes(needle) ||
            book.chapters.some(chapter => chapter.title.toLocaleLowerCase().includes(needle))
        )
      : books;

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
          <Stack gap={3} p={2} aria-busy="true">
            <span className="sr-only">{t('editor.loadingBooks')}</span>
            {[0, 1, 2, 3].map(i => (
              <Skeleton key={i} height="12" borderRadius="control" />
            ))}
          </Stack>
        ) : books.length === 0 ? (
          <Text fontSize="sm" color="inkMuted" p={3}>
            {t('editor.noBooks')}
          </Text>
        ) : (
          <>
            {books.length > 3 && (
              <Box position="sticky" top={0} zIndex={1} bg="surface" pb={2} pt={1}>
                <label htmlFor={searchId} className="sr-only">
                  {t('editor.searchBooks')}
                </label>
                <InputGroup startElement={<Search size={16} aria-hidden />}>
                  <Input
                    id={searchId}
                    name="book-search"
                    type="search"
                    size="sm"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={t('editor.searchBooks')}
                    autoComplete="off"
                    borderRadius="control"
                  />
                </InputGroup>
              </Box>
            )}
            {visibleBooks.length === 0 ? (
              <Text fontSize="sm" color="inkMuted" p={3}>
                {t('editor.noSearchResults')}
              </Text>
            ) : (
              <BookList
                books={visibleBooks}
                currentBookId={currentBook?.id || null}
                currentChapterId={currentChapter?.id || null}
                expandedBookIds={expandedBookIds}
                onAfterBookSelect={onAfterBookSelect}
                hideYourBooksHeading={hideYourBooksHeading}
              />
            )}
          </>
        )}
      </Box>
    );
  }
);
