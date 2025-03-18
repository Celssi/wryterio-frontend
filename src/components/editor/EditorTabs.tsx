'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Chapter } from '@/models';
import { countWords, getStatusHexColor } from '@/utils/textUtils';
import { Box, Button as ChakraButton, Flex, Text } from '@chakra-ui/react';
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
    const { colors } = useThemeValues();
    const { colorMode } = useColorMode();
    const isDark = colorMode === 'dark';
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

      // Use the hex color version for the icon
      return getStatusHexColor(
        wordCount,
        chapter.targetWordCount,
        isActive,
        isDark,
        !!chapter.content
      );
    };

    return (
      <Box>
        <Flex
          overflowX="auto"
          overflowY="hidden"
          whiteSpace="nowrap"
          bg={colors.subHeaderBg}
          borderBottom="1px"
          borderColor={colors.borderColor}
          justifyContent="space-between"
          css={{
            '&::-webkit-scrollbar': {
              width: '8px',
              height: '8px',
              background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              background: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
              borderRadius: 'full',
            },
          }}
        >
          <Flex overflowX="auto">
            {/* Book Metadata Tab - Non-closable */}
            {onShowBookMetadata && (
              <Flex
                direction="row"
                align="center"
                py={3}
                px={4}
                cursor="pointer"
                onClick={onShowBookMetadata}
                fontWeight="medium"
                fontSize="sm"
                color={
                  isBookMetadataVisible
                    ? isDark
                      ? 'teal.200'
                      : 'teal.600'
                    : colors.textColor
                }
                borderBottomWidth="2px"
                borderBottomColor={
                  isBookMetadataVisible
                    ? isDark
                      ? 'teal.200'
                      : 'teal.500'
                    : 'transparent'
                }
                bg={
                  isBookMetadataVisible
                    ? isDark
                      ? 'rgba(45, 212, 191, 0.1)'
                      : 'rgba(45, 212, 191, 0.08)'
                    : 'transparent'
                }
                transition="all 0.2s"
                _hover={{
                  color: isDark ? 'teal.200' : 'teal.600',
                }}
                role="tab"
                aria-selected={isBookMetadataVisible}
              >
                <Book size={14} color={isDark ? 'rgb(153, 246, 228)' : 'rgb(13, 148, 136)'} />
                <Text
                  overflow="hidden"
                  textOverflow="ellipsis"
                  ml={2}
                  whiteSpace="nowrap"
                >
                  {t('editor.bookDetails') || 'Book Details'}
                </Text>
              </Flex>
            )}

            {openChapters.map(chapter => (
              <Flex
                key={chapter.id}
                direction="row"
                align="center"
                py={3}
                px={4}
                cursor="pointer"
                onClick={() => onTabChange(chapter.id)}
                fontWeight="medium"
                fontSize="sm"
                color={
                  currentChapter?.id === chapter.id && !isBookMetadataVisible
                    ? isDark
                      ? 'teal.200'
                      : 'teal.600'
                    : colors.textColor
                }
                borderBottomWidth="2px"
                borderBottomColor={
                  currentChapter?.id === chapter.id && !isBookMetadataVisible
                    ? isDark
                      ? 'teal.200'
                      : 'teal.500'
                    : 'transparent'
                }
                bg={
                  currentChapter?.id === chapter.id && !isBookMetadataVisible
                    ? isDark
                      ? 'rgba(45, 212, 191, 0.1)'
                      : 'rgba(45, 212, 191, 0.08)'
                    : 'transparent'
                }
                transition="all 0.2s"
                _hover={{
                  color: isDark ? 'teal.200' : 'teal.600',
                }}
                role="tab"
                aria-selected={currentChapter?.id === chapter.id && !isBookMetadataVisible}
              >
                <FileText size={14} color={getChapterIconColor(chapter)} />
                <Text
                  maxW={currentChapter?.id === chapter.id ? 'auto' : '160px'}
                  overflow="hidden"
                  textOverflow="ellipsis"
                  ml={2}
                  whiteSpace="nowrap"
                >
                  {chapter.title}
                </Text>
                <ChakraButton
                  aria-label="Close tab"
                  size="xs"
                  variant="ghost"
                  ml={1}
                  onClick={e => onCloseTab(e as unknown as ReactMouseEvent, chapter.id)}
                  borderRadius="full"
                  minW="auto"
                  p={1}
                  _hover={{
                    bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <X size={14} />
                </ChakraButton>
              </Flex>
            ))}
          </Flex>

          {(currentChapter || isBookMetadataVisible) && (
            <Flex>
              <ChakraButton
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                size="sm"
                variant="ghost"
                mr={2}
                alignSelf="center"
                onClick={onFullscreenToggle}
                borderRadius="full"
                p={2}
                _hover={{
                  bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                }}
                title={
                  isFullscreen
                    ? t('editor.tooltips.exitFullscreen')
                    : t('editor.tooltips.fullscreen')
                }
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </ChakraButton>
              <ChakraButton
                aria-label="Chapter settings"
                size="sm"
                variant="ghost"
                mr={2}
                alignSelf="center"
                onClick={e => toggleEditBar(e as unknown as ReactMouseEvent)}
                borderRadius="full"
                p={2}
                _hover={{
                  bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                }}
                title={t('editor.tooltips.settings')}
              >
                <Settings size={16} />
              </ChakraButton>
            </Flex>
          )}
        </Flex>
      </Box>
    );
  }
);
