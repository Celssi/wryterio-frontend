'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { countWords, getWordCountStatusColor } from '@/utils/textUtils';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FileText, GripVertical, Trash2 } from 'lucide-react';
import React, { useState } from 'react';

export interface SortableSubchapterItemProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  onSelect: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export const SortableSubchapterItem: React.FC<SortableSubchapterItemProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  onSelect,
  onDelete,
}) => {
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const [isDragging, setIsDragging] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  // Set up sortable
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Calculate word count and status

  const getSubchapterIconColor = () => {
    // Default colors based on active state
    const defaultColor = isActive
      ? colorMode === 'dark'
        ? '#4FD1C5' // teal.200 in hex
        : '#2C7A7B' // teal.600 in hex
      : colorMode === 'dark'
        ? '#A0AEC0' // gray.400 in hex
        : '#718096'; // gray.500 in hex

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

    return defaultColor;
  };

  // Handle clicking on the subchapter item - improved with isSelecting state
  const handleSelectSubchapter = async () => {
    if (isSelecting) return;
    setIsSelecting(true);
    try {
      await onSelect(id);
    } catch (error) {
      console.error('Error selecting subchapter:', error);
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
      opacity={isDragging ? 0.4 : 1}
      role="group"
      maxWidth="100%"
      width="100%"
      overflow="hidden"
    >
      <Box
        cursor="grab"
        p={1}
        borderRadius="md"
        mr={1}
        {...attributes}
        {...listeners}
        _hover={{ bg: colorMode === 'dark' ? 'whiteAlpha.100' : 'blackAlpha.50', opacity: 0.9 }}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        opacity={0.6}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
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

      <Button
        variant={isActive ? 'solid' : 'ghost'}
        size="sm"
        w={{ base: 'calc(100% - 59px)', md: '198px', lg: '288px' }}
        h="auto"
        display="flex"
        alignItems="center"
        justifyContent="flex-start"
        py={{ base: 1.5, md: 2 }}
        px="2"
        borderRadius="md"
        onClick={handleSelectSubchapter}
        disabled={isSelecting}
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
      >
        <Flex align="center" width="100%">
          <Box display="inline-flex" mr={{ base: 1.5, md: 2 }} alignItems="center" flexShrink={0}>
            <FileText size={14} color={getSubchapterIconColor()} />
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
                if (onDelete) {
                  onDelete(id).catch(error => {
                    console.error('Error deleting subchapter:', error);
                  });
                }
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
