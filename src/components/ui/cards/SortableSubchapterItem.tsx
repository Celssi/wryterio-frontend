'use client';

import { SortableItemBase } from '@/components/ui/base/SortableItemBase';
import React from 'react';

export interface SortableSubchapterItemProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  onSelectAction: (id: string) => Promise<void>;
  onDeleteAction?: (id: string) => Promise<void>;
}

export const SortableSubchapterItem: React.FC<SortableSubchapterItemProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  onSelectAction,
  onDeleteAction,
}) => {
  // Simply use the base component with subchapter-specific settings
  return (
    <SortableItemBase
      id={id}
      title={title}
      isActive={isActive}
      content={content}
      targetWordCount={targetWordCount}
      onSelectAction={onSelectAction}
      onDeleteAction={onDeleteAction}
      isSubchapter={true}
      // Adjust styling for subchapters
      width={{ base: 'calc(100% - 59px)', md: '198px', lg: '288px' }}
    />
  );
};
