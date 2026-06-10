'use client';

import { useThemeValues } from '@/components/ui';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import { countWords } from '@/utils/wordCountUtils';
import { Box, Button, Flex, Image, Text } from '@chakra-ui/react';
import { BookMarked, ChevronRight, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { ReactNode, useState } from 'react';

function calculateBookItemWordTotal(items: { content?: string }[] = []) {
  return items.reduce((sum, item) => sum + countWords(item.content || ''), 0);
}

export interface BookItemProps {
  id: string;
  title: string;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: (id: string) => Promise<void>;
  onToggleExpand: (id: string) => void;
  onDelete?: (id: string) => void;
  children?: ReactNode;
  chapters?: { content?: string }[];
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

    const getIconColor = () => {
      const wordCount = calculateBookItemWordTotal(chapters);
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
      <Box>
        <Button
          variant={isActive ? 'solid' : 'ghost'}
          justifyContent="stretch"
          alignItems="stretch"
          onClick={handleSelect}
          size="md"
          py={0}
          px="3"
          height={{ base: '56px', md: '48px' }}
          minHeight={{ base: '56px', md: '48px' }}
          width="100%"
          borderRadius="md"
          fontWeight={isActive ? 'semibold' : 'normal'}
          bg={isActive ? colors.cardActiveBg : 'transparent'}
          color={isActive ? colors.cardActiveColor : colors.textColor}
          _hover={{
            bg: isActive ? colors.cardActiveHoverBg : colors.inactiveItemHoverBg,
          }}
          _before={
            isActive
              ? {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: '15%',
                  bottom: '15%',
                  width: '3px',
                  borderRadius: '0 4px 4px 0',
                  bg: colors.accentColor,
                }
              : undefined
          }
          position="relative"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          boxShadow={isActive ? colors.cardBoxShadow : 'none'}
          transition="background-color 0.15s ease, box-shadow 0.15s ease"
          className="book-item"
          disabled={isSelecting}
        >
          <Flex flex="1" minW={0} w="100%" h="100%" align="center" justify="space-between" gap={2}>
            <Flex flex="1" align="center" overflow="hidden" minW={0}>
              <Box display="inline-flex" alignItems="center" mr={2} flexShrink={0}>
                {coverImageUrl ? (
                  <Image
                    src={coverImageUrl}
                    alt=""
                    w={{ base: '32px', md: '28px' }}
                    h={{ base: '40px', md: '36px' }}
                    objectFit="cover"
                    borderRadius="sm"
                    display="block"
                  />
                ) : (
                  <BookMarked size={14} color={getIconColor()} />
                )}
              </Box>
              <Text overflow="hidden" textOverflow="ellipsis" lineHeight="short">
                {title}
              </Text>
            </Flex>

            <Flex alignItems="center" flexShrink={0}>
              {onDelete && (
                <Box
                  onClick={e => {
                    e.stopPropagation();
                    onDelete(id);
                  }}
                  p={{ base: 2.5, md: 2 }}
                  minWidth={{ base: '40px', md: '36px' }}
                  minHeight={{ base: '40px', md: '36px' }}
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
                  <Trash2 size={15} />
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
                p={{ base: 2.5, md: 2 }}
                ml={0.5}
                minWidth={{ base: '40px', md: '36px' }}
                minHeight={{ base: '40px', md: '36px' }}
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
                <ChevronRight size={15} />
              </Box>
            </Flex>
          </Flex>
        </Button>

        {isExpanded && (
          <Box
            pl={{ base: 0, md: 2 }}
            mt={{ base: 2, md: 2 }}
            mb={2}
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
