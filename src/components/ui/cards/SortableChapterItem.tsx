'use client';

import { SortableItemBase } from '@/components/ui/base';
import { SortableSubchapterList } from '@/components/ui/cards';
import { useColorMode } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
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
  onSelectAction: (id: string) => Promise<void>;
  onDeleteAction?: (id: string) => void;
  onCreateSubchapterAction?: (parentId: string) => Promise<void>;
  onSubchapterSelectAction?: (id: string) => Promise<void>;
  onSubchapterDeleteAction?: (id: string) => Promise<void>;
  onSubchaptersReorderAction?: (parentId: string, reorderedIds: string[]) => Promise<void>;
}

export const SortableChapterItem: React.FC<SortableChapterItemProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  subchapters = [],
  currentChapterId,
  onSelectAction,
  onDeleteAction,
  onCreateSubchapterAction,
  onSubchapterSelectAction,
  onSubchapterDeleteAction,
  onSubchaptersReorderAction,
}) => {
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
  const [isExpanded, setIsExpanded] = useState(false);
  const hasSubchapters = subchapters && subchapters.length > 0;

  const isSubchapterSelected =
    currentChapterId !== null && subchapters.some(subchapter => subchapter.id === currentChapterId);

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
    if (onCreateSubchapterAction) {
      await onCreateSubchapterAction(id);
      setIsExpanded(true);
    }
  };

  const rightActions = (
    <Box ml={1}>
      <Button
        variant="ghost"
        size="xs"
        borderRadius="md"
        onClick={toggleExpand}
        disabled={!hasSubchapters && !onCreateSubchapterAction}
        opacity={hasSubchapters || onCreateSubchapterAction ? 0.7 : 0.3}
        _hover={{
          opacity: 0.9,
          bg: colorMode === 'dark' ? 'whiteAlpha.200' : 'blackAlpha.100',
        }}
        minWidth="40px"
        minHeight="40px"
        height="40px"
        p={2}
      >
        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </Button>
    </Box>
  );

  const safeOnDelete = onDeleteAction
    ? async (id: string) => {
        if (onDeleteAction) onDeleteAction(id);
        return Promise.resolve();
      }
    : undefined;

  return (
    <Box width="100%">
      <SortableItemBase
        id={id}
        title={title}
        isActive={isActive}
        content={content}
        targetWordCount={targetWordCount}
        subchapters={subchapters}
        onSelectAction={onSelectAction}
        onDeleteAction={safeOnDelete}
        rightActions={rightActions}
        isSubchapter={false}
      />

      {isExpanded && hasSubchapters && onSubchapterSelectAction && onSubchaptersReorderAction && (
        <SortableSubchapterList
          subchapters={subchapters}
          currentChapterId={currentChapterId}
          onSubchapterSelectAction={onSubchapterSelectAction}
          onSubchapterDeleteAction={onSubchapterDeleteAction}
          onSubchaptersReorderAction={reorderedIds => onSubchaptersReorderAction(id, reorderedIds)}
        />
      )}

      {isExpanded && onCreateSubchapterAction && (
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
