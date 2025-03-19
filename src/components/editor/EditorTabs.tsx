'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { IconButton } from '@/components/editor/ui';
import { useLocalization } from '@/hooks/useLocalization';
import { Chapter } from '@/models';
import { countWords, getStatusHexColor } from '@/utils/textUtils';
import { Box, Flex, Text } from '@chakra-ui/react';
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

      // Use the hex color version for the icon
      return getStatusHexColor(
        wordCount,
        chapter.targetWordCount,
        isActive,
        isDark,
        !!chapter.content
      );
    };

    // Tab colors
    const activeTextColor = isDark ? 'teal.200' : 'teal.600';
    const inactiveTextColor = colors.textColor;
    const activeTabBg = isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(45, 212, 191, 0.08)';
    const hoverTabBg = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';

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
                fontWeight={isBookMetadataVisible ? 'medium' : 'normal'}
                color={isBookMetadataVisible ? activeTextColor : inactiveTextColor}
                bg={isBookMetadataVisible ? activeTabBg : 'transparent'}
                _hover={{ bg: isBookMetadataVisible ? activeTabBg : hoverTabBg }}
                borderTopLeftRadius="md"
                borderBottomLeftRadius={isBookMetadataVisible ? 0 : 'md'}
                transition="all 0.15s ease"
                borderRight="1px"
                borderRightColor={colors.borderColor}
              >
                <Book
                  size={14}
                  color={isBookMetadataVisible ? activeTextColor : inactiveTextColor}
                  style={{ marginRight: 8 }}
                />
                <Text
                  fontSize="sm"
                  display={{ base: 'none', md: 'block' }}
                  textOverflow="ellipsis"
                  overflow="hidden"
                  whiteSpace="nowrap"
                  maxW="180px"
                  transition="all 0.15s ease"
                >
                  {t('editor.bookMetadata')}
                </Text>
              </Flex>
            )}

            {/* Chapter Tabs */}
            {openChapters.map(chapter => (
              <Flex
                key={chapter.id}
                direction="row"
                align="center"
                py={3}
                px={4}
                cursor="pointer"
                onClick={() => onTabChange(chapter.id)}
                fontWeight={currentChapter?.id === chapter.id ? 'medium' : 'normal'}
                color={currentChapter?.id === chapter.id ? activeTextColor : inactiveTextColor}
                bg={
                  currentChapter?.id === chapter.id && !isBookMetadataVisible
                    ? activeTabBg
                    : 'transparent'
                }
                _hover={{
                  bg:
                    currentChapter?.id === chapter.id && !isBookMetadataVisible
                      ? activeTabBg
                      : hoverTabBg,
                }}
                borderTopRadius="md"
                borderBottomRadius={
                  currentChapter?.id === chapter.id && !isBookMetadataVisible ? 0 : 'md'
                }
                transition="all 0.15s ease"
                ml={1}
                position="relative"
              >
                <FileText
                  size={14}
                  color={getChapterIconColor(chapter)}
                  style={{ marginRight: 8 }}
                />
                <Text
                  fontSize="sm"
                  display={{ base: 'none', md: 'block' }}
                  textOverflow="ellipsis"
                  overflow="hidden"
                  whiteSpace="nowrap"
                  maxW="180px"
                  transition="all 0.15s ease"
                >
                  {chapter.title}
                </Text>

                {/* Close button */}
                <Box
                  as="span"
                  onClick={e => onCloseTab(e, chapter.id)}
                  ml={{ base: 2, md: 3 }}
                  p={1}
                  opacity={0.7}
                  _hover={{ opacity: 1 }}
                  lineHeight={1}
                  borderRadius="full"
                >
                  <X size={14} />
                </Box>
              </Flex>
            ))}
          </Flex>

          {/* Tab Controls */}
          <Flex align="center" mr={2}>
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
                />

                {/* Fullscreen toggle */}
                {onFullscreenToggle && (
                  <IconButton
                    icon={isFullscreen ? Minimize2 : Maximize2}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    onClick={onFullscreenToggle}
                  />
                )}
              </>
            )}
          </Flex>
        </Flex>
      </Box>
    );
  }
);
