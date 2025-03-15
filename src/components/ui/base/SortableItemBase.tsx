'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { countTotalWords, countWords, getWordCountStatusColor } from '@/utils/textUtils';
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
  onSelect: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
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
  onSelect,
  onDelete,
  rightActions,
  leftMargin = 1,
  width = { base: 'calc(100% - 65px)', md: '180px', lg: '270px' },
  isSubchapter = false,
  ...props
}) => {
  // Common setup and state
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const [isSelecting, setIsSelecting] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  // Common style
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    zIndex: isDragging ? 2 : 1,
    ...props.style,
  } as React.CSSProperties;

  // Common color logic
  const getIconColor = () => {
    // Default colors based on active state
    const defaultColor = isActive
      ? colorMode === 'dark'
        ? '#4FD1C5' // teal.200 in hex
        : '#2C7A7B' // teal.600 in hex
      : colorMode === 'dark'
        ? '#A0AEC0' // gray.400 in hex
        : '#718096'; // gray.500 in hex

    // If we have a target word count, calculate status color
    if (targetWordCount) {
      // Use appropriate word count method based on whether it has subchapters
      const wordCount =
        isSubchapter || !subchapters.length
          ? countWords(content)
          : countTotalWords(content, subchapters);

      const statusColor = getWordCountStatusColor(wordCount, targetWordCount, defaultColor);

      // Convert theme colors (like 'green.500') to hex values
      if (statusColor === 'green.500') return colorMode === 'dark' ? '#48BB78' : '#38A169';
      if (statusColor === 'yellow.500') return colorMode === 'dark' ? '#ECC94B' : '#D69E2E';
      if (statusColor === 'red.500') return colorMode === 'dark' ? '#F56565' : '#E53E3E';

      return statusColor; // Return the calculated color if it's already in hex
    }

    return defaultColor;
  };

  // Common selection handler
  const handleSelect = async () => {
    if (isSelecting) return;
    setIsSelecting(true);
    try {
      await onSelect(id);
    } catch (error) {
      console.error(`Error selecting ${isSubchapter ? 'subchapter' : 'chapter'}:`, error);
    } finally {
      setIsSelecting(false);
    }
  };

  // Render common UI structure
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
        _active={{ cursor: 'grabbing' }}
        opacity={0.6}
        _hover={{ opacity: 0.9 }}
        mr={leftMargin}
        aria-label="Drag to reorder"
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
        py={{ base: 1.5, md: 2 }}
        px="2"
        w={width}
        borderRadius="md"
        fontWeight={isActive ? 'medium' : 'normal'}
        fontSize={{ base: 'xs', md: 'sm' }}
        bg={
          isActive
            ? colorMode === 'dark'
              ? 'rgba(20, 120, 130, 0.2)'
              : 'rgba(226, 232, 240, 0.8)'
            : 'transparent'
        }
        color={isActive ? (colorMode === 'dark' ? 'teal.200' : 'teal.700') : colors.textColor}
        _hover={{
          bg: isActive
            ? colorMode === 'dark'
              ? 'rgba(20, 120, 130, 0.3)'
              : 'rgba(226, 232, 240, 0.9)'
            : colorMode === 'dark'
              ? 'rgba(45, 55, 72, 0.3)'
              : 'rgba(237, 242, 247, 0.8)',
        }}
        position="relative"
        overflow="hidden"
        transition="all 0.2s"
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
          {onDelete && (
            <Box
              onClick={e => {
                e.stopPropagation();
                if (onDelete) {
                  onDelete(id).catch(error => {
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
                bg: colorMode === 'dark' ? 'rgba(255, 0, 0, 0.15)' : 'rgba(255, 0, 0, 0.1)',
                color: colorMode === 'dark' ? 'red.300' : 'red.500',
              }}
              opacity={isActive ? 0.6 : 0.3}
              _groupHover={{ opacity: 0.8 }}
              transition="all 0.2s"
              display="inline-flex"
              alignItems="center"
              cursor="pointer"
              p={1}
              color={colorMode === 'dark' ? 'red.300' : 'red.500'}
            >
              <Trash2 size={12} />
            </Box>
          )}
        </Flex>
      </Button>

      {/* Optional right actions */}
      {rightActions}
    </Flex>
  );
};
