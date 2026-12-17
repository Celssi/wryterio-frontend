'use client';

import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { useBookListStore, useBookStateStore, useUIStateStore } from '@/stores';
import { findChapterTextHits, MIN_TEXT_NEEDLE_LENGTH } from '@/utils/chapterSearch';
import {
  Badge,
  Box,
  chakra,
  CloseButton,
  Drawer,
  Flex,
  Input,
  InputGroup,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FileText, Search } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { Fragment, useId, useState } from 'react';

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

interface ChapterHit {
  bookId: string;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  /** Plain-text excerpt around a match in the chapter text (text hits only). */
  excerpt?: string;
}

const MAX_CHAPTER_HITS = 20;

function findChapterHits(books: Book[], needle: string): ChapterHit[] {
  if (!needle) return [];
  const hits: ChapterHit[] = [];
  for (const book of books) {
    for (const chapter of book.chapters) {
      if (chapter.title.toLocaleLowerCase().includes(needle)) {
        hits.push({
          bookId: book.id,
          bookTitle: book.title,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
        });
        if (hits.length >= MAX_CHAPTER_HITS) return hits;
      }
    }
  }
  return hits;
}

/**
 * Merges title hits and text hits, dropping text hits for chapters whose title
 * already matched. Title hits keep the front of the list and do not count
 * towards the text-hit quota.
 */
function mergeChapterHits(titleHits: ChapterHit[], textHits: ChapterHit[]): ChapterHit[] {
  const titleHitKeys = new Set(titleHits.map(hit => `${hit.bookId}-${hit.chapterId}`));
  const merged = [...titleHits];
  for (const textHit of textHits) {
    const key = `${textHit.bookId}-${textHit.chapterId}`;
    if (titleHitKeys.has(key)) continue;
    titleHitKeys.add(key);
    merged.push(textHit);
  }
  return merged;
}

/** Wraps the first case-insensitive match of `needle` in <mark>. */
function HighlightedText({ text, needle }: { text: string; needle: string }) {
  const index = needle ? text.toLocaleLowerCase().indexOf(needle) : -1;
  if (index < 0) return <>{text}</>;
  return (
    <Fragment>
      {text.slice(0, index)}
      <Box
        as="mark"
        bg="accentSubtle"
        color="inherit"
        borderRadius="2px"
        px="1px"
        fontWeight="semibold"
      >
        {text.slice(index, index + needle.length)}
      </Box>
      {text.slice(index + needle.length)}
    </Fragment>
  );
}

const ChapterSearchResults = observer(
  ({
    hits,
    needle,
    currentChapterId,
    onAfterSelect,
  }: {
    hits: ChapterHit[];
    needle: string;
    currentChapterId: string | null;
    onAfterSelect?: () => void;
  }) => {
    const { t } = useLocalization();
    const bookListStore = useBookListStore();
    const headingId = useId();
    if (hits.length === 0) return null;

    return (
      <Box as="section" aria-labelledby={headingId} mb={3}>
        <Text
          id={headingId}
          as="h3"
          fontSize="xs"
          fontWeight="semibold"
          textTransform="uppercase"
          letterSpacing="0.06em"
          color="inkMuted"
          px={2}
          pt={1}
          pb={1.5}
        >
          {t('editor.searchResults.chapters', { count: hits.length })}
        </Text>
        <Stack as="ul" gap={1} listStyleType="none" m={0} p={0}>
          {hits.map(hit => {
            const isCurrent = hit.chapterId === currentChapterId;
            return (
              <Box as="li" key={`${hit.bookId}-${hit.chapterId}`}>
                <chakra.button
                  type="button"
                  w="full"
                  minH="44px"
                  display="flex"
                  alignItems="center"
                  gap={2.5}
                  px={2.5}
                  py={2}
                  textAlign="left"
                  borderRadius="control"
                  borderWidth="1px"
                  borderColor={isCurrent ? 'accent' : 'line'}
                  bg={isCurrent ? 'accentSubtle' : 'canvas'}
                  cursor="pointer"
                  _hover={{ bg: 'accentSubtle' }}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={async () => {
                    await bookListStore.openChapterInBook(hit.bookId, hit.chapterId);
                    onAfterSelect?.();
                  }}
                >
                  <Box flexShrink={0} color="accent">
                    <FileText size={16} aria-hidden />
                  </Box>
                  <Box minW={0} flex="1">
                    <Text fontSize="sm" color="inkHeading" lineClamp={2}>
                      <HighlightedText text={hit.chapterTitle} needle={needle} />
                    </Text>
                    <Text fontSize="xs" color="inkMuted" truncate>
                      {hit.bookTitle}
                    </Text>
                    {hit.excerpt && (
                      <Text fontSize="xs" color="inkMuted" lineClamp={2} mt={0.5}>
                        <HighlightedText text={hit.excerpt} needle={needle} />
                      </Text>
                    )}
                  </Box>
                </chakra.button>
              </Box>
            );
          })}
        </Stack>
        <Text
          as="h3"
          fontSize="xs"
          fontWeight="semibold"
          textTransform="uppercase"
          letterSpacing="0.06em"
          color="inkMuted"
          px={2}
          pt={4}
          pb={1.5}
        >
          {t('editor.searchResults.books')}
        </Text>
      </Box>
    );
  }
);

function PanelListContent({
  isLoading,
  hasBooks,
  visibleBooks,
  currentBookId,
  currentChapterId,
  expandedBookIds,
  onAfterBookSelect,
  chapterHits,
  textHitCount,
  needle,
}: {
  chapterHits: ChapterHit[];
  textHitCount: number;
  needle: string;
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
    <>
      {needle && (
        <p className="sr-only" role="status">
          {t('editor.searchResults.summary', {
            chapters: chapterHits.length,
            books: visibleBooks.length,
          })}
        </p>
      )}
      {needle && textHitCount > 0 && (
        <p className="sr-only" role="status">
          {t('editor.searchResults.textMatches', { count: textHitCount })}
        </p>
      )}
      <ChapterSearchResults
        hits={chapterHits}
        needle={needle}
        currentChapterId={currentChapterId}
        onAfterSelect={onAfterBookSelect}
      />
      <BookList
        books={visibleBooks}
        currentBookId={currentBookId}
        currentChapterId={currentChapterId}
        expandedBookIds={expandedBookIds}
        onAfterBookSelect={onAfterBookSelect}
      />
    </>
  );
}

/**
 * Scrollable books and chapters tree for the editor navigation popover/drawer.
 */
export const EditorNavigationPanelBody = observer(
  ({ onAfterBookSelect, onClose, titleAs = 'text' }: EditorNavigationPanelBodyProps = {}) => {
    const bookStateStore = useBookStateStore();
    const uiStateStore = useUIStateStore();
    const {
      displayBooks: books,
      currentBook,
      currentChapter,
      isLoading,
      initialized,
    } = bookStateStore;
    const { expandedBookIds } = uiStateStore;
    const { colors } = useThemeValues();
    const [query, setQuery] = useState('');
    const needle = query.trim().toLocaleLowerCase();
    const titleHits = findChapterHits(books, needle);
    const textHits =
      needle.length >= MIN_TEXT_NEEDLE_LENGTH ? findChapterTextHits(books, needle) : [];
    const chapterHits = needle ? mergeChapterHits(titleHits, textHits) : [];
    const matchedBookIds = new Set(chapterHits.map(hit => hit.bookId));
    const visibleBooks = needle
      ? books.filter(
          book =>
            matchedBookIds.has(book.id) ||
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
            chapterHits={chapterHits}
            textHitCount={textHits.length}
            needle={needle}
          />
        </Box>
      </Flex>
    );
  }
);
