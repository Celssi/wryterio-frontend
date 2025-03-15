'use client';

import { SortableSubchapterItem } from '@/components';
import { SortableListBase } from '@/components/ui/base/SortableListBase';
import { Chapter } from '@/models';
import React from 'react';

interface SortableSubchapterListProps {
  subchapters: Chapter[];
  currentChapterId: string | null;
  onSubchapterSelect: (id: string) => Promise<void>;
  onSubchapterDelete?: (id: string) => Promise<void>;
  onSubchaptersReorder: (reorderedSubchapterIds: string[]) => Promise<void>;
}

export const SortableSubchapterList: React.FC<SortableSubchapterListProps> = ({
  subchapters,
  currentChapterId,
  onSubchapterSelect,
  onSubchapterDelete,
  onSubchaptersReorder,
}) => {
  // Render function for individual subchapter items
  const renderSubchapterItem = (subchapter: Chapter) => (
    <SortableSubchapterItem
      key={subchapter.id}
      id={subchapter.id}
      title={subchapter.title}
      content={subchapter.content}
      targetWordCount={subchapter.targetWordCount}
      isActive={currentChapterId === subchapter.id}
      onSelect={onSubchapterSelect}
      onDelete={onSubchapterDelete}
    />
  );

  // Use the base sortable list component with subchapter-specific styling
  return (
    <SortableListBase
      items={subchapters}
      onReorder={onSubchaptersReorder}
      renderItem={renderSubchapterItem}
      listStyles={{
        padding: { base: 4, md: 6 },
        margin: { base: 1, md: 2 },
        borderStyle: { base: '1px solid', md: '1px solid' },
        borderColor: { base: 'rgba(160, 174, 192, 0.25)', md: 'rgba(160, 174, 192, 0.3)' },
      }}
    />
  );
};
