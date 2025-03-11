'use client';

import { Button as ChakraButton, Flex, Text } from '@chakra-ui/react';
import { FileText, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { Chapter } from '@/models/content';

interface EditorTabsProps {
  openChapters: Chapter[];
  currentChapter: Chapter | null;
  onTabChange: (chapterId: string) => void;
  onCloseTab: (e: MouseEvent, chapterId: string) => void;
}

export const EditorTabs = observer(
  ({ openChapters, currentChapter, onTabChange, onCloseTab }: EditorTabsProps) => {
    const { colors } = useThemeValues();
    const { colorMode } = useColorMode();
    const isDark = colorMode === 'dark';

    return (
      <Flex
        overflowX="auto"
        overflowY="hidden"
        whiteSpace="nowrap"
        bg={colors.subHeaderBg}
        borderBottom="1px"
        borderColor={colors.borderColor}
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
              currentChapter?.id === chapter.id ? (isDark ? 'teal.200' : 'teal.500') : 'transparent'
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
            <FileText size={14} />
            <Text maxW="160px" overflow="hidden" textOverflow="ellipsis" ml={2}>
              {chapter.title}
            </Text>
            <ChakraButton
              aria-label="Close tab"
              size="xs"
              variant="ghost"
              ml={1}
              onClick={e => onCloseTab(e as unknown as MouseEvent, chapter.id)}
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
    );
  }
);
