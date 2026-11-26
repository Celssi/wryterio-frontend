'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { IconButton } from '@/components/editor/ui';
import { ScrollHintArrows } from '@/components/ui';
import { scrollItemIntoStrip, useLocalization, useScrollHints } from '@/hooks';
import { Chapter } from '@/models';
import { useBookStateStore, useEditorStateStore } from '@/stores';
import { countWords, getStatusHexColor } from '@/utils';
import { Box, Flex, Tabs, Text } from '@chakra-ui/react';
import { Book, FileText, Maximize2, Settings, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { MouseEvent as ReactMouseEvent, useEffect, useRef } from 'react';

interface EditorTabsProps {
  openChapters: Chapter[];
  currentChapter: Chapter | null;
  onShowBookMetadata?: () => void;
  onHideBookMetadata?: () => void;
  isBookMetadataVisible?: boolean;
}

export const EditorTabs = observer(
  ({
    openChapters,
    currentChapter,
    onShowBookMetadata,
    onHideBookMetadata,
    isBookMetadataVisible = false,
  }: EditorTabsProps) => {
    const editorStateStore = useEditorStateStore();
    const bookStateStore = useBookStateStore();

    const { isDark, colors } = useColorModeHelpers();
    const { t } = useLocalization();
    const listRef = useRef<HTMLDivElement>(null);
    const hasScrolledOnceRef = useRef(false);
    const scrollHints = useScrollHints(listRef);

    // Add ESC key handler for fullscreen
    useEffect(() => {
      const handleEscKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && editorStateStore.isFullscreen) {
          editorStateStore.setFullscreen(false);
        }
      };

      window.addEventListener('keydown', handleEscKey);
      return () => window.removeEventListener('keydown', handleEscKey);
    }, [editorStateStore.isFullscreen, editorStateStore]);

    const getChapterIconColor = (chapter: Chapter): string => {
      const isActive = currentChapter?.id === chapter.id;
      const wordCount = countWords(chapter.content || '');

      return getStatusHexColor(
        wordCount,
        chapter.targetWordCount,
        isActive,
        isDark,
        !!chapter.content
      );
    };

    // Find the index of current chapter or book metadata
    const currentValue = isBookMetadataVisible
      ? 'book-metadata'
      : currentChapter?.id || openChapters[0]?.id || '';

    // Keep the active tab visible inside the (mobile) horizontal tab strip when a
    // book is opened, a chapter is switched or tabs are added/closed.
    const openChapterCount = openChapters.length;
    useEffect(() => {
      const list = listRef.current;
      if (!list || !currentValue) return;
      const frame = requestAnimationFrame(() => {
        const tab = Array.from(list.querySelectorAll<HTMLElement>('[data-tab-id]')).find(
          el => el.dataset.tabId === currentValue
        );
        scrollItemIntoStrip(list, tab ?? null, hasScrolledOnceRef.current ? 'smooth' : 'auto');
        hasScrolledOnceRef.current = true;
      });
      return () => cancelAnimationFrame(frame);
    }, [currentValue, openChapterCount]);

    // Handle tab change
    const handleTabChange = (value: string) => {
      if (value === 'book-metadata' && onShowBookMetadata) {
        onShowBookMetadata();
        return;
      }
      // Ignore stale tabs that no longer belong to the current book.
      if (!bookStateStore.findChapterInCurrentBook(value)) return;
      bookStateStore.selectChapter(value);
      if (isBookMetadataVisible && onHideBookMetadata) {
        onHideBookMetadata();
      }
    };

    // Handle close tab
    const handleCloseTab = async (e: ReactMouseEvent, chapterId: string) => {
      e.stopPropagation(); // Prevent tab selection when clicking the close button
      await bookStateStore.closeChapter(chapterId);
    };

    return (
      <Box>
        <Tabs.Root
          variant="line"
          value={currentValue}
          onValueChange={e => handleTabChange(e.value)}
          lazyMount
          css={{
            background: colors.subHeaderBg,
            borderBottom: '1px',
            borderColor: colors.borderColor,
          }}
        >
          <Flex justify="space-between" width="100%">
            <Box
              flex="1"
              minW={0}
              overflow={{ base: 'hidden', md: 'visible' }}
              w="full"
              position="relative"
              maxWidth="100%"
            >
              <Tabs.List
                ref={listRef}
                className="wr-scroll-strip wr-scroll-strip--mobile-only"
                css={{
                  display: 'flex',
                  width: '100%',
                  paddingBottom: '6px',
                  paddingTop: '6px',
                  flexWrap: 'nowrap',
                  overflowX: 'auto',
                  overflowY: 'hidden',
                  '@media (min-width: 48rem)': {
                    flexWrap: 'wrap',
                    alignContent: 'flex-start',
                    rowGap: '4px',
                    overflowX: 'visible',
                    overflowY: 'visible',
                  },
                }}
              >
                {/* Book Metadata Tab */}
                {onShowBookMetadata && (
                  <Tabs.Trigger
                    value="book-metadata"
                    data-tab-id="book-metadata"
                    py={2.5}
                    px={{ base: 3, sm: 4 }}
                    _selected={{
                      color: colors.activeTabColor,
                      bg: colors.tabActiveBg,
                    }}
                    _hover={{ bg: colors.tabHoverBg }}
                    css={{
                      borderTopLeftRadius: '0.5rem',
                      borderTopRightRadius: '0.5rem',
                      borderRight: '1px',
                      borderRightColor: colors.borderColor,
                      fontWeight: isBookMetadataVisible ? 'medium' : 'normal',
                      minWidth: { base: 'auto', sm: '120px' },
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      color: isBookMetadataVisible
                        ? colors.activeTabColor
                        : colors.inactiveTabColor,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Flex align="center" gap={{ base: '6px', sm: '8px' }}>
                      <Book size={16} />
                      <Text
                        fontSize="sm"
                        display="block"
                        textOverflow="ellipsis"
                        overflow="hidden"
                        whiteSpace="nowrap"
                        maxW={{ base: '120px', sm: '180px' }}
                        fontWeight={isBookMetadataVisible ? 'medium' : 'normal'}
                      >
                        {t('editor.bookMetadata')}
                      </Text>
                    </Flex>
                  </Tabs.Trigger>
                )}

                {/* Chapter Tabs */}
                {openChapters.map(chapter => (
                  <Tabs.Trigger
                    key={chapter.id}
                    value={chapter.id}
                    data-tab-id={chapter.id}
                    py={2.5}
                    px={{ base: 3, sm: 4 }}
                    _selected={{
                      color: colors.activeTabColor,
                      bg: colors.tabActiveBg,
                    }}
                    _hover={{ bg: colors.tabHoverBg }}
                    css={{
                      borderTopRadius: '0.5rem',
                      marginLeft: '0.25rem',
                      fontWeight: currentChapter?.id === chapter.id ? 'medium' : 'normal',
                      position: 'relative',
                      minWidth: { base: 'auto', sm: '150px' },
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      color:
                        currentChapter?.id === chapter.id
                          ? colors.activeTabColor
                          : colors.inactiveTabColor,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Flex align="center" width="100%" justify="space-between">
                      <Flex
                        align="center"
                        gap={{ base: '6px', sm: '8px' }}
                        flex="1"
                        overflow="hidden"
                      >
                        <Box flexShrink={0}>
                          <FileText size={16} color={getChapterIconColor(chapter)} />
                        </Box>
                        <Text
                          fontSize="sm"
                          display="block"
                          textOverflow="ellipsis"
                          overflow="hidden"
                          whiteSpace="nowrap"
                          flex="1"
                          maxW={{ base: '140px', sm: '220px' }}
                          title={chapter.title}
                          fontWeight={currentChapter?.id === chapter.id ? 'medium' : 'normal'}
                        >
                          {chapter.title}
                        </Text>
                      </Flex>

                      {/* Close button */}
                      <Box
                        as="span"
                        onClick={(e: ReactMouseEvent) => handleCloseTab(e, chapter.id)}
                        ml={{ base: 2, sm: 3 }}
                        p={1}
                        opacity={0.4}
                        transform="scale(0.9)"
                        _hover={{
                          opacity: 1,
                          bg: colors.closeButtonHoverBg,
                          transform: 'scale(1)',
                        }}
                        lineHeight={1}
                        borderRadius="full"
                        flexShrink={0}
                        transition="all 0.15s ease"
                      >
                        <X size={14} />
                      </Box>
                    </Flex>
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <ScrollHintArrows targetRef={listRef} bg={colors.subHeaderBg} {...scrollHints} />
            </Box>

            {/* Tab Controls */}
            {!isBookMetadataVisible && (
              <Flex
                align="center"
                mx={{ base: 2, md: 3 }}
                flexShrink={0}
                minWidth="65px"
                justify="flex-end"
              >
                {/* Settings button */}
                <IconButton
                  icon={Settings}
                  onClick={editorStateStore.toggleSettingsBar}
                  size="sm"
                  minW={{ base: '44px', md: '36px' }}
                  h={{ base: '44px', md: '36px' }}
                  aria-label={t('editor.tooltips.settings')}
                  aria-pressed={editorStateStore.showSettingsBar}
                  title={t('editor.tooltips.settings')}
                  css={{
                    marginRight: '4px',
                    '&:hover': {
                      bg: colors.tabHoverBg,
                    },
                  }}
                />

                {/* Fullscreen toggle */}
                {!editorStateStore.isFullscreen && (
                  <IconButton
                    icon={Maximize2}
                    onClick={() => editorStateStore.setFullscreen(!editorStateStore.isFullscreen)}
                    size="sm"
                    minW={{ base: '44px', md: '36px' }}
                    h={{ base: '44px', md: '36px' }}
                    mr={0}
                    aria-label={t('editor.tooltips.fullscreen')}
                    title={t('editor.tooltips.fullscreen')}
                    css={{
                      transition: 'all 0.2s ease',
                      borderRadius: '8px',
                      '&:hover': {
                        transform: 'scale(1.1)',
                        bg: colors.tabHoverBg,
                        boxShadow: isDark ? 'var(--wr-shadow-sm)' : 'var(--wr-shadow-sm)',
                      },
                      '&:active': {
                        transform: 'scale(0.95)',
                      },
                    }}
                  />
                )}
              </Flex>
            )}
          </Flex>
          <Tabs.Indicator
            mt="-1.5px"
            height="2.5px"
            bg={colors.tabIndicatorColor}
            borderRadius="1px"
            boxShadow={`0 0 6px ${colors.tabIndicatorColor}40`}
            transition="all 0.25s cubic-bezier(0.4, 0, 0.2, 1)"
          />
        </Tabs.Root>
      </Box>
    );
  }
);
