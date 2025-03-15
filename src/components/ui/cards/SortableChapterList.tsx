'use client';

import { SortableChapterItem } from '@/components';
import { SortableListBase } from '@/components/ui/base/SortableListBase';
import { Chapter } from '@/models';
import React from 'react';

interface SortableChapterListProps {
  chapters: Chapter[];
  currentChapterId: string | null;
  onChapterSelect: (id: string) => Promise<void>;
  onChapterDelete?: (id: string) => void;
  onChaptersReorder: (reorderedChapterIds: string[]) => Promise<void>;
  onCreateSubchapter?: (parentId: string) => Promise<void>;
  onSubchapterSelect?: (id: string) => Promise<void>;
  onSubchapterDelete?: (id: string) => Promise<void>;
  onSubchaptersReorder?: (parentId: string, reorderedIds: string[]) => Promise<void>;
}

export const SortableChapterList: React.FC<SortableChapterListProps> = ({
  chapters,
  currentChapterId,
  onChapterSelect,
  onChapterDelete,
  onChaptersReorder,
  onCreateSubchapter,
  onSubchapterSelect,
  onSubchapterDelete,
  onSubchaptersReorder,
}) => {
  // Render function for individual chapter items
  const renderChapterItem = (chapter: Chapter) => (
    <SortableChapterItem
      key={chapter.id}
      id={chapter.id}
      title={chapter.title}
      content={chapter.content}
      targetWordCount={chapter.targetWordCount}
      subchapters={chapter.subchapters}
      isActive={currentChapterId === chapter.id}
      currentChapterId={currentChapterId}
      onSelect={onChapterSelect}
      onDelete={
        chapters.length > 1 && onChapterDelete ? () => onChapterDelete(chapter.id) : undefined
      }
      onCreateSubchapter={onCreateSubchapter}
      onSubchapterSelect={onSubchapterSelect}
      onSubchapterDelete={onSubchapterDelete}
      onSubchaptersReorder={onSubchaptersReorder}
    />
  );

  // Use the base sortable list component
  return (
    <SortableListBase
      items={chapters}
      onReorder={onChaptersReorder}
      renderItem={renderChapterItem}
      listStyles={{
        padding: { base: 1, md: 3 },
        margin: { base: 2, md: 3 },
        borderStyle: { base: '1px solid', md: '2px solid' },
        borderColor: { base: 'rgba(160, 174, 192, 0.3)', md: 'rgba(160, 174, 192, 0.35)' },
      }}
    />
  );
};
