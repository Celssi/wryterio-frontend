'use client';

import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { useBookStateStore, useUIStateStore } from '@/stores';
import {
  Badge,
  Box,
  CloseButton,
  Drawer,
  Flex,
  Input,
  InputGroup,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Search } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { useId, useState } from 'react';

import { BookList } from './BookList';

export interface EditorNavigationPanelBodyProps {
  /** Called after a book is selected (e.g. close mobile drawer). */
  onAfterBookSelect?: () => void;
  /** Shows a close button in the header (mobile drawer). */
  onClose?: () => void;
  /** Render the title as the Drawer title for accessibility. */
  titleAs?: 'drawer' | 'text';
}

function PanelHeader({
  titleAs,
  count,
  onClose,
  showSearch,
  query,
  onQueryChange,
}: {
  titleAs: 'drawer' | 'text';
  count: number;
  onClose?: () => void;
  showSearch: boolean;
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const { t } = useLocalization();
  const searchId = useId();
  return (
    <Box
      flexShrink={0}
      px={4}
      pt={onClose ? 'calc(env(safe-area-inset-top, 0px) + 12px)' : 3}
      pb={3}
      borderBottomWidth="1px"
      borderColor="line"
    >
      <Flex align="center" justify="space-between" gap={3} minH="40px">
        <Flex align="center" gap={2} minW={0}>
          {titleAs === 'drawer' ? (
            <Drawer.Title
              fontFamily="heading"
              fontSize="lg"
              fontWeight="semibold"
              color="inkHeading"
            >
              {t('editor.yourBooks')}
            </Drawer.Title>
          ) : (
            <Text
              as="h2"
              fontFamily="heading"
              fontSize="lg"
              fontWeight="semibold"
              color="inkHeading"
            >
              {t('editor.yourBooks')}
            </Text>
          )}
          {count > 0 && (
            <Badge bg="accentSubtle" color="accent" borderRadius="full" px={2} fontSize="xs">
              {count}
            </Badge>
          )}
        </Flex>
        {onClose && (
          <CloseButton size="md" onClick={onClose} aria-label={t('editor.closeBookList')} />
        )}
      </Flex>
      {showSearch && (
        <Box mt={3}>
          <label htmlFor={searchId} className="sr-only">
            {t('editor.searchBooks')}
          </label>
          <InputGroup
            startElement={<Search size={16} aria-hidden />}
            startElementProps={{ ps: '13px', pe: 0, color: 'inkMuted', pointerEvents: 'none' }}
          >
            <Input
              id={searchId}
              name="book-search"
              type="search"
              size="md"
              h="42px"
              ps="40px"
              css={{ paddingInlineStart: '40px' }}
              value={query}
              onChange={e => onQueryChange(e.target.value)}
              placeholder={t('editor.searchBooks')}
              autoComplete="off"
              borderRadius="control"
              bg="canvas"
              borderColor="line"
            />
          </InputGroup>
        </Box>
      )}
    </Box>
  );
}

function PanelListContent({
  isLoading,
  hasBooks,
  visibleBooks,
  currentBookId,
  currentChapterId,
  expandedBookIds,
  onAfterBookSelect,
}: {
  isLoading: boolean;
  hasBooks: boolean;
  visibleBooks: Book[];
  currentBookId: string | null;
  currentChapterId: string | null;
  expandedBookIds: Record<string, boolean>;
  onAfterBookSelect?: () => void;
}) {
  const { t } = useLocalization();
  return isLoading ? (
    <Stack gap={3} p={2} aria-busy="true">
      <span className="sr-only">{t('editor.loadingBooks')}</span>
      {[0, 1, 2, 3].map(i => (
        <Skeleton key={i} height="12" borderRadius="control" />
      ))}
    </Stack>
  ) : !hasBooks ? (
    <Text fontSize="sm" color="inkMuted" p={3}>
      {t('editor.noBooks')}
    </Text>
  ) : visibleBooks.length === 0 ? (
    <Text fontSize="sm" color="inkMuted" p={3}>
      {t('editor.noSearchResults')}
    </Text>
  ) : (
    <BookList
      books={visibleBooks}
      currentBookId={currentBookId}
      currentChapterId={currentChapterId}
      expandedBookIds={expandedBookIds}
      onAfterBookSelect={onAfterBookSelect}
    />
  );
}

/**
 * Scrollable books and chapters tree for the editor navigation popover/drawer.
 */
export const EditorNavigationPanelBody = observer(
  ({ onAfterBookSelect, onClose, titleAs = 'text' }: EditorNavigationPanelBodyProps = {}) => {
    const bookStateStore = useBookStateStore();
    const uiStateStore = useUIStateStore();
    const { books, currentBook, currentChapter, isLoading, initialized } = bookStateStore;
    const { expandedBookIds } = uiStateStore;
    const { colors } = useThemeValues();
    const [query, setQuery] = useState('');
    const needle = query.trim().toLocaleLowerCase();
    const visibleBooks = needle
      ? books.filter(
          book =>
            book.title.toLocaleLowerCase().includes(needle) ||
            book.chapters.some(chapter => chapter.title.toLocaleLowerCase().includes(needle))
        )
      : books;

    const showSearch = initialized && books.length > 3;

    return (
      <Flex
        direction="column"
        flex={{ base: '1 1 auto', md: 'unset' }}
        minH={0}
        h={{ base: '100%', md: 'auto' }}
        maxH={{ md: 'min(70vh, 560px)' }}
      >
        <PanelHeader
          titleAs={titleAs}
          count={initialized ? books.length : 0}
          onClose={onClose}
          showSearch={showSearch}
          query={query}
          onQueryChange={setQuery}
        />
        <Box
          flex="1 1 auto"
          minH={0}
          overflowY="auto"
          overflowX="hidden"
          px={2}
          py={2}
          pb={{ base: 'calc(env(safe-area-inset-bottom, 0px) + 8px)', md: 2 }}
          css={{
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': { width: '4px' },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': {
              background: colors.scrollbarThumbBg,
              borderRadius: '24px',
            },
          }}
        >
          <PanelListContent
            isLoading={isLoading && !initialized}
            hasBooks={books.length > 0}
            visibleBooks={visibleBooks}
            currentBookId={currentBook?.id || null}
            currentChapterId={currentChapter?.id || null}
            expandedBookIds={expandedBookIds}
            onAfterBookSelect={onAfterBookSelect}
          />
        </Box>
      </Flex>
    );
  }
);
