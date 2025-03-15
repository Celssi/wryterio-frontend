'use client';

import { SortableSubchapterList } from '@/components/ui/cards';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Chapter } from '@/models';
import { countTotalWords, getWordCountStatusColor } from '@/utils/textUtils';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronRight, FileText, GripVertical, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export interface SortableChapterItemProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  subchapters?: Chapter[];
  currentChapterId: string | null;
  onSelect: (id: string) => Promise<void>;
  onDelete?: (id: string) => void;
  onCreateSubchapter?: (parentId: string) => Promise<void>;
  onSubchapterSelect?: (id: string) => Promise<void>;
  onSubchapterDelete?: (id: string) => Promise<void>;
  onSubchaptersReorder?: (parentId: string, reorderedIds: string[]) => Promise<void>;
}

export const SortableChapterItem: React.FC<SortableChapterItemProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  subchapters = [],
  currentChapterId,
  onSelect,
  onDelete,
  onCreateSubchapter,
  onSubchapterSelect,
  onSubchapterDelete,
  onSubchaptersReorder,
}) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
  const [isSelecting, setIsSelecting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const hasSubchapters = subchapters && subchapters.length > 0;

  // Check if any of this chapter's subchapters is currently selected
  const isSubchapterSelected =
    currentChapterId !== null && subchapters.some(subchapter => subchapter.id === currentChapterId);

  // Auto-expand when a subchapter is selected
  useEffect(() => {
    if (isSubchapterSelected && !isExpanded) {
      setIsExpanded(true);
    }
  }, [isSubchapterSelected, isExpanded]);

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
    if (targetWordCount) {
      // Count words in this chapter and all its subchapters
      const totalWordCount = countTotalWords(content, subchapters);
      const statusColor = getWordCountStatusColor(totalWordCount, targetWordCount, defaultColor);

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

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleCreateSubchapter = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCreateSubchapter) {
      await onCreateSubchapter(id);
      // Auto-expand when adding a subchapter
      setIsExpanded(true);
    }
  };

  return (
    <Box width="100%">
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
          px="2"
          w={{ base: 'calc(100% - 65px)', md: '180px', lg: '270px' }}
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

        {/* Expand/Collapse button */}
        <Box ml={1}>
          <Button
            variant="ghost"
            size="xs"
            borderRadius="md"
            onClick={toggleExpand}
            disabled={!hasSubchapters && !onCreateSubchapter}
            opacity={hasSubchapters || onCreateSubchapter ? 0.7 : 0.3}
            _hover={{
              opacity: 0.9,
              bg: colorMode === 'dark' ? 'whiteAlpha.200' : 'blackAlpha.100',
            }}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </Button>
        </Box>
      </Flex>

      {/* Subchapters list */}
      {isExpanded && hasSubchapters && onSubchapterSelect && onSubchaptersReorder && (
        <SortableSubchapterList
          subchapters={subchapters}
          currentChapterId={currentChapterId}
          onSubchapterSelect={onSubchapterSelect}
          onSubchapterDelete={onSubchapterDelete}
          onSubchaptersReorder={reorderedIds => onSubchaptersReorder(id, reorderedIds)}
        />
      )}

      {/* Add subchapter button - Now visible when expanded, not just when active */}
      {isExpanded && onCreateSubchapter && (
        <Box pl={{ base: 4, md: 6 }} width="100%" mt={2}>
          <Button
            size="xs"
            variant="ghost"
            onClick={handleCreateSubchapter}
            opacity={isActive ? 0.8 : 0.6}
            width="100%"
            justifyContent="flex-start"
            _hover={{
              opacity: 0.9,
              bg: colorMode === 'dark' ? 'whiteAlpha.200' : 'blackAlpha.100',
            }}
            fontSize="xs"
            color={colorMode === 'dark' ? 'gray.300' : 'gray.600'}
            px={2}
          >
            <Flex alignItems="center">
              <Plus size={12} style={{ marginRight: '4px' }} />
              {t('editor.addSubchapter')}
            </Flex>
          </Button>
        </Box>
      )}
    </Box>
  );
};
