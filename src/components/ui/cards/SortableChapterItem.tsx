'use client';

import { SortableItemBase } from '@/components/ui/base';
import { Box } from '@chakra-ui/react';
import React from 'react';

export interface SortableChapterItemProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  onSelectAction: (id: string) => Promise<void>;
  onDeleteAction?: (id: string) => void;
  onDuplicateAction?: (id: string) => void;
}

export const SortableChapterItem: React.FC<SortableChapterItemProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  onSelectAction,
  onDeleteAction,
  onDuplicateAction,
}) => {
  const safeOnDelete = onDeleteAction
    ? async (chapterId: string) => {
        if (onDeleteAction) onDeleteAction(chapterId);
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
        onSelectAction={onSelectAction}
        onDeleteAction={safeOnDelete}
        onDuplicateAction={onDuplicateAction}
      />
    </Box>
  );
};
