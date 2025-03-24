'use client';

import { SortableChapterItem } from '@/components';
import { SortableListBase } from '@/components/ui/base';
import { Chapter } from '@/models';
import React from 'react';

interface SortableChapterListProps {
  chapters: Chapter[];
  currentChapterId: string | null;
  onChapterSelectAction: (id: string) => Promise<void>;
  onChapterDeleteAction?: (id: string) => void;
  onChaptersReorderAction: (reorderedChapterIds: string[]) => Promise<void>;
  onCreateSubchapterAction?: (parentId: string) => Promise<void>;
  onSubchapterSelectAction?: (id: string) => Promise<void>;
  onSubchapterDeleteAction?: (id: string) => Promise<void>;
  onSubchaptersReorderAction?: (parentId: string, reorderedIds: string[]) => Promise<void>;
}

export const SortableChapterList: React.FC<SortableChapterListProps> = ({
  chapters,
  currentChapterId,
  onChapterSelectAction,
  onChapterDeleteAction,
  onChaptersReorderAction,
  onCreateSubchapterAction,
  onSubchapterSelectAction,
  onSubchapterDeleteAction,
  onSubchaptersReorderAction,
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
      onSelectAction={onChapterSelectAction}
      onDeleteAction={
        chapters.length > 1 && onChapterDeleteAction
          ? () => onChapterDeleteAction(chapter.id)
          : undefined
      }
      onCreateSubchapterAction={onCreateSubchapterAction}
      onSubchapterSelectAction={onSubchapterSelectAction}
      onSubchapterDeleteAction={onSubchapterDeleteAction}
      onSubchaptersReorderAction={onSubchaptersReorderAction}
    />
  );

  // Use the base sortable list component
  return (
    <SortableListBase
      items={chapters}
      onReorderAction={onChaptersReorderAction}
      renderItemAction={renderChapterItem}
      listStyles={{
        padding: { base: 1, md: 3 },
        margin: { base: 2, md: 3 },
        borderStyle: { base: '1px solid', md: '2px solid' },
        borderColor: { base: 'rgba(160, 174, 192, 0.3)', md: 'rgba(160, 174, 192, 0.35)' },
      }}
    />
  );
};
