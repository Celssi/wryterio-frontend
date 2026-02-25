'use client';

import { useThemeValues } from '@/components/ui';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import { countWords } from '@/utils/wordCountUtils';
import { Box, Button, Flex, Image, Text } from '@chakra-ui/react';
import { BookMarked, ChevronRight, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { ReactNode, useState } from 'react';

export interface BookItemProps {
  id: string;
  title: string;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: (id: string) => Promise<void>;
  onToggleExpand: (id: string) => void;
  onDelete?: (id: string) => void;
  children?: ReactNode;
  chapters?: any[];
  targetWordCount?: string | number;
  coverImageUrl?: string;
}

export const BookItem = observer(
  ({
    id,
    title,
    isActive,
    isExpanded,
    onSelect,
    onToggleExpand,
    onDelete,
    children,
    chapters = [],
    targetWordCount,
    coverImageUrl,
  }: BookItemProps) => {
    const { colors } = useThemeValues();
    const [isSelecting, setIsSelecting] = useState(false);

    const calculateTotalWords = (items: any[] = []) => {
      let total = 0;

      const countItemWords = (item: any) => {
        total += countWords(item.content || '');

        if (item.subchapters && item.subchapters.length > 0) {
          item.subchapters.forEach(countItemWords);
        }
      };

      items.forEach(countItemWords);
      return total;
    };

    const getIconColor = () => {
      const wordCount = calculateTotalWords(chapters);
      const hasContent = wordCount > 0;

      return getStatusHexColor(
        wordCount,
        targetWordCount,
        true,
        document.documentElement.dataset.theme === 'dark',
        hasContent
      );
    };

    const handleSelect = async () => {
      if (isSelecting) return;
      setIsSelecting(true);
      try {
        await onSelect(id);
      } finally {
        setIsSelecting(false);
      }
    };

    return (
      <Box mb={2}>
        <Button
          variant={isActive ? 'solid' : 'ghost'}
          justifyContent="space-between"
          onClick={handleSelect}
          size="md"
          py={{ base: 3, md: 4 }}
          px="3"
          height="56px"
          minHeight="56px"
          width="100%"
          borderRadius="md"
          fontWeight={isActive ? 'semibold' : 'normal'}
          bg={isActive ? colors.cardActiveBg : 'transparent'}
          color={isActive ? colors.cardActiveColor : colors.textColor}
          _hover={{
            bg: isActive ? colors.cardActiveHoverBg : colors.inactiveItemHoverBg,
            transform: isActive ? 'none' : 'translateX(5px)',
          }}
          position="relative"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          boxShadow={isActive ? colors.cardBoxShadow : 'none'}
          transition="all 0.2s"
          className="book-item"
          disabled={isSelecting}
        >
          <Flex flex="1" align="center" overflow="hidden">
            <Box display="inline-flex" alignItems="center" mr={2} flexShrink={0}>
              {coverImageUrl ? (
                <Image
                  src={coverImageUrl}
                  alt=""
                  w="32px"
                  h="40px"
                  objectFit="cover"
                  borderRadius="sm"
                />
              ) : (
                <BookMarked size={16} color={getIconColor()} />
              )}
            </Box>
            <Text overflow="hidden" textOverflow="ellipsis">
              {title}
            </Text>
          </Flex>

          <Flex>
            {onDelete && (
              <Box
                onClick={e => {
                  e.stopPropagation();
                  onDelete(id);
                }}
                p={2.5}
                minWidth="40px"
                minHeight="40px"
                borderRadius="md"
                _hover={{
                  bg: colors.deleteButtonHoverBg,
                  color: colors.deleteButtonColor,
                }}
                opacity={isActive ? 0.6 : 0.3}
                _groupHover={{ opacity: 0.8 }}
                transition="all 0.2s"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                color={colors.deleteButtonColor}
                role="button"
              >
                <Trash2 size={16} />
              </Box>
            )}
            <Box
              transform={isExpanded ? 'rotate(90deg)' : 'rotate(0)'}
              transition="transform 0.2s"
              onClick={async e => {
                e.stopPropagation();
                onToggleExpand(id);
                if (!isActive) {
                  setIsSelecting(true);
                  try {
                    await onSelect(id);
                  } finally {
                    setIsSelecting(false);
                  }
                }
              }}
              p={2.5}
              ml={0.5}
              minWidth="40px"
              minHeight="40px"
              flexShrink={0}
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              borderRadius="full"
              _hover={{
                bg: colors.expandButtonHoverBg,
              }}
              role="button"
            >
              <ChevronRight size={16} />
            </Box>
          </Flex>
        </Button>

        {isExpanded && (
          <Box
            pl={{ base: 0, md: 2 }}
            mt={{ base: 2, md: 2 }}
            mb={2}
            borderLeft="1px"
            borderColor={colors.borderColor}
            maxWidth="100%"
            overflow="hidden"
          >
            {children}
          </Box>
        )}
      </Box>
    );
  }
);
