'use client';

import { SortableChapterItem } from '@/components';
import { Chapter } from '@/models';
import { Box } from '@chakra-ui/react';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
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
  // Configure the drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
    useSensor(TouchSensor)
  );

  // Handle the end of a drag event
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = chapters.findIndex(chapter => chapter.id === active.id);
      const newIndex = chapters.findIndex(chapter => chapter.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = arrayMove(
          chapters.map(chapter => chapter.id),
          oldIndex,
          newIndex
        );
        onChaptersReorder(newOrder);
      }
    }
  };

  return (
    <Box
      pl={{ base: 1, md: 3 }}
      mt={{ base: 2, md: 3 }}
      pt={1}
      borderLeft={{ base: '1px solid', md: '2px solid' }}
      borderColor={{ base: 'rgba(160, 174, 192, 0.3)', md: 'rgba(160, 174, 192, 0.35)' }}
      position="relative"
      width="100%"
    >
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={chapters.map(chapter => chapter.id)}
          strategy={verticalListSortingStrategy}
        >
          {chapters.map(chapter => (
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
                chapters.length > 1 && onChapterDelete
                  ? () => onChapterDelete(chapter.id)
                  : undefined
              }
              onCreateSubchapter={onCreateSubchapter}
              onSubchapterSelect={onSubchapterSelect}
              onSubchapterDelete={onSubchapterDelete}
              onSubchaptersReorder={onSubchaptersReorder}
            />
          ))}
        </SortableContext>
      </DndContext>
    </Box>
  );
};
