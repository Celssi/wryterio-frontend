'use client';

import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FileText, GripVertical, Trash2 } from 'lucide-react';
import React, { useState } from 'react';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { countWords, getWordCountStatusColor } from '@/utils/textUtils';

export interface SortableChapterItemProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  onSelect: (id: string) => Promise<void>;
  onDelete?: (id: string) => void;
}

export const SortableChapterItem: React.FC<SortableChapterItemProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  onSelect,
  onDelete,
}) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const [isSelecting, setIsSelecting] = useState(false);

  // Use the useSortable hook from dnd-kit to make the item draggable
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  // Apply styles from dnd-kit
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    zIndex: isDragging ? 2 : 1,
  } as React.CSSProperties;

  // Determine the icon color based on word count status or default
  const getChapterIconColor = () => {
    // Default colors based on active state
    const defaultColor = isActive
      ? colorMode === 'dark'
        ? '#4FD1C5'
        : '#2c7a7b'
      : colorMode === 'dark'
        ? '#a0aec0'
        : '#718096';

    // If we have both content and target word count, calculate status color
    if (content && targetWordCount) {
      const wordCount = countWords(content);
      const statusColor = getWordCountStatusColor(wordCount, targetWordCount, defaultColor);

      // Convert theme colors (like 'green.500') to hex values
      if (statusColor === 'green.500') return colorMode === 'dark' ? '#48BB78' : '#38A169';
      if (statusColor === 'yellow.500') return colorMode === 'dark' ? '#ECC94B' : '#D69E2E';
      if (statusColor === 'red.500') return colorMode === 'dark' ? '#F56565' : '#E53E3E';

      return statusColor; // Return the calculated color if it's already in hex
    }

    // Otherwise use default color based on active state
    return defaultColor;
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
        mr={1}
        aria-label="Drag to reorder"
        touchAction="none"
        data-test-id="chapter-drag-handle"
        className="chapter-drag-handle"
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

      <Button
        variant={isActive ? 'solid' : 'ghost'}
        justifyContent="flex-start"
        onClick={handleSelect}
        role="group"
        size="sm"
        py={{ base: 1.5, md: 2 }}
        px={{ base: 2, md: 3 }}
        width="calc(100% - 24px)"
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
          {isActive && (
            <Box
              position="absolute"
              left="0"
              top="25%"
              height="50%"
              width="2px"
              bgGradient={colors.activeIndicatorGradient || 'linear(to-b, teal.200, teal.500)'}
              borderRightRadius="full"
            />
          )}
          <Box display="inline-flex" mr={{ base: 1.5, md: 2 }} alignItems="center" flexShrink={0}>
            <FileText size={14} color={getChapterIconColor()} />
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

          {onDelete && (
            <Box
              onClick={e => {
                e.stopPropagation();
                onDelete(id);
              }}
              p={1.5}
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
              color={colorMode === 'dark' ? 'red.300' : 'red.500'}
            >
              <Trash2 size={12} />
            </Box>
          )}
        </Flex>
      </Button>
    </Flex>
  );
};
