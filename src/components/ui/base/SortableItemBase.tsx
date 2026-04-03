'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import { countWords } from '@/utils/wordCountUtils';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FileText, GripVertical, Trash2 } from 'lucide-react';
import React, { useState } from 'react';

export interface SortableItemBaseProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  subchapters?: any[];
  onSelectAction: (id: string) => Promise<void>;
  onDeleteAction?: (id: string) => Promise<void>;
  className?: string;
  style?: React.CSSProperties;
  rightActions?: React.ReactNode;
  leftMargin?: string | Record<string, string>;
  width?: Record<string, string>;
  indentLevel?: number;
  isSubchapter?: boolean;
}

export const SortableItemBase: React.FC<SortableItemBaseProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  subchapters = [],
  onSelectAction,
  onDeleteAction,
  rightActions,
  leftMargin = 1,
  width = { base: 'calc(100% - 76px)', md: '163px', lg: '263px' },
  isSubchapter = false,
  ...props
}) => {
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const [isSelecting, setIsSelecting] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    zIndex: isDragging ? 2 : 1,
    ...props.style,
  } as React.CSSProperties;

  const getIconColor = () => {
    let wordCount = 0;

    // For subchapters, just count the content
    if (isSubchapter) {
      wordCount = countWords(content || '');
    }
    // For chapters, count content plus all subchapter content
    else {
      // First add the chapter's own content
      wordCount = countWords(content || '');

      // Then add content from subchapters if they exist
      if (subchapters && subchapters.length > 0) {
        // Recursive function to count words in subchapters
        const countSubchapterWords = (items: any[] = []) => {
          let total = 0;

          for (const item of items) {
            total += countWords(item.content || '');

            if (item.subchapters && item.subchapters.length > 0) {
              total += countSubchapterWords(item.subchapters);
            }
          }

          return total;
        };

        wordCount += countSubchapterWords(subchapters);
      }
    }

    // Use the hex color version for the icon without considering active state
    return getStatusHexColor(wordCount, targetWordCount, true, colorMode === 'dark', !!content);
  };

  const handleSelect = async () => {
    if (isSelecting) return;
    setIsSelecting(true);
    try {
      await onSelectAction(id);
    } catch (error) {
      console.error(`Error selecting ${isSubchapter ? 'subchapter' : 'chapter'}:`, error);
    } finally {
      setIsSelecting(false);
    }
  };

  return (
    <Flex
      ref={setNodeRef}
      style={style}
      align="center"
      mb={2}
      maxWidth="100%"
      width="100%"
      overflow="hidden"
      {...attributes}
    >
      {/* Drag handle */}
      <Box
        {...listeners}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        p={1}
        cursor="grab"
        borderRadius="md"
        _active={{ cursor: 'grabbing' }}
        opacity={0.5}
        _hover={{ opacity: 0.9, bg: colors.tabHoverBg }}
        transition="all 0.15s ease"
        mr={leftMargin}
        touchAction="none"
        userSelect="none"
        style={{
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
        }}
      >
        <GripVertical size={15} />
      </Box>

      {/* Item button */}
      <Button
        variant={isActive ? 'solid' : 'ghost'}
        justifyContent="flex-start"
        onClick={handleSelect}
        role="group"
        size="sm"
        py={{ base: 2, md: 3 }}
        px="3"
        height="48px"
        minHeight="48px"
        w={width}
        borderRadius="md"
        fontWeight={isActive ? 'medium' : 'normal'}
        fontSize={{ base: 'xs', md: 'sm' }}
        bg={isActive ? colors.sortableItemActiveBg : 'transparent'}
        color={isActive ? colors.sortableItemActiveColor : colors.textColor}
        _hover={{
          bg: isActive ? colors.sortableItemActiveHoverBg : colors.sortableItemInactiveHoverBg,
        }}
        _before={
          isActive
            ? {
                content: '""',
                position: 'absolute',
                left: 0,
                top: '20%',
                bottom: '20%',
                width: '2px',
                borderRadius: '0 3px 3px 0',
                bg: colors.accentColor,
              }
            : undefined
        }
        position="relative"
        overflow="hidden"
        transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
        textAlign="left"
        disabled={isSelecting}
      >
        <Flex align="center" width="100%">
          <Box display="inline-flex" mr={{ base: 1.5, md: 2 }} alignItems="center" flexShrink={0}>
            <FileText size={14} color={getIconColor()} />
          </Box>
          <Text
            flex="1"
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            fontSize={{ base: 'xs', md: 'sm' }}
          >
            {title}
          </Text>

          {/* Delete button */}
          {onDeleteAction && (
            <Box
              onClick={e => {
                e.stopPropagation();
                if (onDeleteAction) {
                  onDeleteAction(id).catch(error => {
                    console.error(
                      `Error deleting ${isSubchapter ? 'subchapter' : 'chapter'}:`,
                      error
                    );
                  });
                }
              }}
              ml={2}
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
              p={2}
              minWidth="32px"
              minHeight="32px"
              color={colors.deleteButtonColor}
            >
              <Trash2 size={14} />
            </Box>
          )}
        </Flex>
      </Button>

      {/* Optional right actions */}
      {rightActions}
    </Flex>
  );
};
