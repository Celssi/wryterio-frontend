'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Chapter } from '@/models';
import { countWords, getWordCountStatusColor } from '@/utils/textUtils';
import { Box, Button as ChakraButton, Flex, Text } from '@chakra-ui/react';
import { FileText, Maximize2, Minimize2, Settings, X } from 'lucide-react';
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
  }: EditorTabsProps) => {
    const { colors } = useThemeValues();
    const { colorMode } = useColorMode();
    const isDark = colorMode === 'dark';
    const [localShowEditBar, setLocalShowEditBar] = useState(false);
    const { t } = useLocalization();

    // Use external state if provided, otherwise use local state
    const isEditBarVisible = showSettingsBar !== undefined ? showSettingsBar : localShowEditBar;

    const toggleEditBar = (e: ReactMouseEvent) => {
      e.stopPropagation();
      if (setShowSettingsBar) {
        setShowSettingsBar(!isEditBarVisible);
      } else {
        setLocalShowEditBar(!localShowEditBar);
      }
    };

    // Function to get icon color based on word count status
    const getChapterIconColor = (chapter: Chapter): string => {
      const isActive = currentChapter?.id === chapter.id;
      const defaultColor = isActive ? (isDark ? 'teal.200' : 'teal.600') : colors.textColor;

      // If no content or no target, use default color
      if (!chapter.content || !chapter.targetWordCount) {
        return isActive
          ? isDark
            ? '#4FD1C5'
            : '#2C7A7B' // teal.200 or teal.600
          : isDark
            ? '#A0AEC0'
            : '#718096'; // Default text colors
      }

      const wordCount = countWords(chapter.content);
      const statusColor = getWordCountStatusColor(wordCount, chapter.targetWordCount, defaultColor);

      // Convert theme colors (like 'green.500') to hex values
      if (statusColor === 'green.500') return isDark ? '#48BB78' : '#38A169';
      if (statusColor === 'yellow.500') return isDark ? '#ECC94B' : '#D69E2E';
      if (statusColor === 'red.500') return isDark ? '#F56565' : '#E53E3E';
      if (statusColor === 'teal.200') return '#4FD1C5';
      if (statusColor === 'teal.600') return '#2C7A7B';

      // For text color from colors object
      if (statusColor === colors.textColor) {
        return isDark ? '#A0AEC0' : '#718096';
      }

      return statusColor; // Return as is if it's already a valid color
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
                  currentChapter?.id === chapter.id
                    ? isDark
                      ? 'teal.200'
                      : 'teal.600'
                    : colors.textColor
                }
                borderBottomWidth="2px"
                borderBottomColor={
                  currentChapter?.id === chapter.id
                    ? isDark
                      ? 'teal.200'
                      : 'teal.500'
                    : 'transparent'
                }
                bg={
                  currentChapter?.id === chapter.id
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
                aria-selected={currentChapter?.id === chapter.id}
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

          {currentChapter && (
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
