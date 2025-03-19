'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { IconButton } from '@/components/editor/ui';
import { useLocalization } from '@/hooks';
import { Chapter } from '@/models';
import { countWords, getStatusHexColor } from '@/utils';
import { Box, Flex, Tabs, Text } from '@chakra-ui/react';
import { Book, FileText, Maximize2, Minimize2, Settings, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { MouseEvent as ReactMouseEvent, useState } from 'react';

interface EditorTabsProps {
  openChapters: Chapter[];
  currentChapter: Chapter | null;
  onTabChange: (chapterId: string) => void;
  onCloseTab: (e: ReactMouseEvent, chapterId: string) => void;
  onChapterTitleUpdate?: (title: string) => void;
  showSettingsBar?: boolean;
  setShowSettingsBar?: (show: boolean) => void;
  isFullscreen?: boolean;
  onFullscreenToggle?: () => void;
  onShowBookMetadata?: () => void;
  isBookMetadataVisible?: boolean;
}

export const EditorTabs = observer(
  ({
    openChapters,
    currentChapter,
    onTabChange,
    onCloseTab,
    showSettingsBar = false,
    setShowSettingsBar,
    isFullscreen = false,
    onFullscreenToggle,
    onShowBookMetadata,
    isBookMetadataVisible = false,
  }: EditorTabsProps) => {
    const { colors, isDark } = useColorModeHelpers();
    const [localShowEditBar, setLocalShowEditBar] = useState(false);
    const { t } = useLocalization();

    const isEditBarVisible = showSettingsBar !== undefined ? showSettingsBar : localShowEditBar;

    const toggleEditBar = (e: ReactMouseEvent) => {
      e.stopPropagation();
      if (setShowSettingsBar) {
        setShowSettingsBar(!isEditBarVisible);
      } else {
        setLocalShowEditBar(!localShowEditBar);
      }
    };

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

    // Tab styling
    const activeTabColor = isDark ? 'teal.200' : 'teal.600';
    const inactiveTextColor = isDark ? 'gray.300' : 'gray.600';
    const tabHoverBg = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
    const indicatorColor = isDark ? 'teal.200' : 'teal.500';

    // Handle tab change
    const handleTabChange = (value: string) => {
      if (value === 'book-metadata' && onShowBookMetadata) {
        onShowBookMetadata();
      } else {
        onTabChange(value);
      }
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
              overflow="hidden"
              css={{
                position: 'relative',
                maxWidth: 'calc(100% - 70px)',
              }}
            >
              <Tabs.List
                css={{
                  display: 'flex',
                  overflowX: 'auto',
                  overflowY: 'hidden',
                  width: '100%',
                  paddingBottom: '6px',
                  paddingTop: '6px',
                  '&::-webkit-scrollbar': {
                    width: '6px',
                    height: '6px',
                    background: 'transparent',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                    borderRadius: 'full',
                  },
                  scrollbarWidth: 'thin',
                  scrollbarColor: isDark
                    ? 'rgba(255, 255, 255, 0.2) transparent'
                    : 'rgba(0, 0, 0, 0.2) transparent',
                  msOverflowStyle: 'none',
                  flexWrap: 'nowrap',
                }}
              >
                {/* Book Metadata Tab */}
                {onShowBookMetadata && (
                  <Tabs.Trigger
                    value="book-metadata"
                    py={2.5}
                    px={{ base: 3, sm: 4 }}
                    _selected={{
                      color: activeTabColor,
                      bg: isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(45, 212, 191, 0.05)',
                    }}
                    _hover={{ bg: tabHoverBg }}
                    css={{
                      borderTopLeftRadius: '0.5rem',
                      borderTopRightRadius: '0.5rem',
                      borderRight: '1px',
                      borderRightColor: colors.borderColor,
                      fontWeight: isBookMetadataVisible ? 'medium' : 'normal',
                      minWidth: { base: 'auto', sm: '120px' },
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      color: isBookMetadataVisible ? activeTabColor : inactiveTextColor,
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
                        maxW={{ base: '80px', sm: '180px' }}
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
                    py={2.5}
                    px={{ base: 3, sm: 4 }}
                    _selected={{
                      color: activeTabColor,
                      bg: isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(45, 212, 191, 0.05)',
                    }}
                    _hover={{ bg: tabHoverBg }}
                    css={{
                      borderTopRadius: '0.5rem',
                      marginLeft: '0.25rem',
                      fontWeight: currentChapter?.id === chapter.id ? 'medium' : 'normal',
                      position: 'relative',
                      minWidth: { base: 'auto', sm: '150px' },
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      color: currentChapter?.id === chapter.id ? activeTabColor : inactiveTextColor,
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
                          fontWeight={currentChapter?.id === chapter.id ? 'medium' : 'normal'}
                        >
                          {chapter.title}
                        </Text>
                      </Flex>

                      {/* Close button */}
                      <Box
                        as="span"
                        onClick={(e: ReactMouseEvent) => onCloseTab(e, chapter.id)}
                        ml={{ base: 2, sm: 3 }}
                        p={1}
                        opacity={0.6}
                        _hover={{
                          opacity: 1,
                          bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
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
            </Box>

            {/* Tab Controls */}
            <Flex align="center" mr={3} flexShrink={0} minWidth="65px" justify="flex-end">
              {/* Only show these controls when metadata tab is not active */}
              {!isBookMetadataVisible && (
                <>
                  {/* Settings button */}
                  <IconButton
                    icon={Settings}
                    aria-label="Settings"
                    isActive={isEditBarVisible}
                    background="transparent"
                    onClick={toggleEditBar}
                    size="sm"
                    css={{
                      marginRight: '8px',
                      '&:hover': {
                        bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      },
                    }}
                  />

                  {/* Fullscreen toggle */}
                  {onFullscreenToggle && (
                    <IconButton
                      icon={isFullscreen ? Minimize2 : Maximize2}
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                      onClick={onFullscreenToggle}
                      size="sm"
                      css={{
                        '&:hover': {
                          bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        },
                      }}
                    />
                  )}
                </>
              )}
            </Flex>
          </Flex>
          <Tabs.Indicator mt="-1.5px" height="2px" bg={indicatorColor} borderRadius="1px" />
        </Tabs.Root>
      </Box>
    );
  }
);
