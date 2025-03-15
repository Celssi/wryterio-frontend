'use client';

import { SortableItemBase } from '@/components/ui/base/SortableItemBase';
import { SortableSubchapterList } from '@/components/ui/cards';
import { useColorMode } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Chapter } from '@/models';
import { Box, Button, Flex } from '@chakra-ui/react';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';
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
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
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

  // Construct the right actions (expand button)
  const rightActions = (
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
  );

  // Safe versions of callback functions that include type checking
  const safeOnDelete = onDelete
    ? async (id: string) => {
        if (onDelete) onDelete(id);
        return Promise.resolve();
      }
    : undefined;

  return (
    <Box width="100%">
      {/* Use the base sortable item component */}
      <SortableItemBase
        id={id}
        title={title}
        isActive={isActive}
        content={content}
        targetWordCount={targetWordCount}
        subchapters={subchapters}
        onSelect={onSelect}
        onDelete={safeOnDelete}
        rightActions={rightActions}
        isSubchapter={false}
      />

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
