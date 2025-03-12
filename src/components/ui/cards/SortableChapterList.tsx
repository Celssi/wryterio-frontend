'use client';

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

import { SortableChapterItem } from '@/components';
import { Chapter } from '@/models';

interface SortableChapterListProps {
  chapters: Chapter[];
  currentChapterId: string | null;
  onChapterSelect: (id: string) => Promise<void>;
  onChapterDelete?: (id: string) => void;
  onChaptersReorder: (reorderedChapterIds: string[]) => Promise<void>;
}

export const SortableChapterList: React.FC<SortableChapterListProps> = ({
  chapters,
  currentChapterId,
  onChapterSelect,
  onChapterDelete,
  onChaptersReorder,
}) => {
  // Define sensors for different input types
  const sensors = useSensors(
    // Lower activation distance for touch helps with scrolling vs dragging on mobile
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250, // Short delay to differentiate between tap and drag
        tolerance: 5, // Small movement tolerance
      },
    }),
    useSensor(PointerSensor, {
      // Shorter activation distance for better responsiveness
      activationConstraint: {
        distance: 4, // 4px movement before drag starts
      },
    }),
    // Support keyboard navigation for accessibility
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end to reorder chapters
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = chapters.findIndex(chapter => chapter.id === active.id);
      const newIndex = chapters.findIndex(chapter => chapter.id === over.id);

      // Use arrayMove utility from dnd-kit to reorder the array
      const newChapters = arrayMove(chapters, oldIndex, newIndex);

      // Call the callback with the reordered chapter IDs
      await onChaptersReorder(newChapters.map(chapter => chapter.id));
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
              isActive={currentChapterId === chapter.id}
              onSelect={onChapterSelect}
              onDelete={
                chapters.length > 1 && onChapterDelete
                  ? () => onChapterDelete(chapter.id)
                  : undefined
              }
            />
          ))}
        </SortableContext>
      </DndContext>
    </Box>
  );
};
