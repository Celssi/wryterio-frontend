'use client';

import { SortableSubchapterItem } from '@/components';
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
      const oldIndex = subchapters.findIndex(subchapter => subchapter.id === active.id);
      const newIndex = subchapters.findIndex(subchapter => subchapter.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = arrayMove(
          subchapters.map(subchapter => subchapter.id),
          oldIndex,
          newIndex
        );
        onSubchaptersReorder(newOrder);
      }
    }
  };

  if (!subchapters || subchapters.length === 0) {
    return null;
  }

  return (
    <Box
      pl={{ base: 4, md: 6 }}
      mt={{ base: 1, md: 2 }}
      borderLeft={{ base: '1px solid', md: '1px solid' }}
      borderColor={{ base: 'rgba(160, 174, 192, 0.25)', md: 'rgba(160, 174, 192, 0.3)' }}
      position="relative"
      width="100%"
    >
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={subchapters.map(subchapter => subchapter.id)}
          strategy={verticalListSortingStrategy}
        >
          {subchapters.map(subchapter => (
            <SortableSubchapterItem
              key={subchapter.id}
              id={subchapter.id}
              title={subchapter.title}
              content={subchapter.content}
              targetWordCount={subchapter.targetWordCount}
              isActive={currentChapterId === subchapter.id}
              onSelect={onSubchapterSelect}
              onDelete={
                onSubchapterDelete
                  ? id => {
                      return onSubchapterDelete(id);
                    }
                  : undefined
              }
            />
          ))}
        </SortableContext>
      </DndContext>
    </Box>
  );
};
