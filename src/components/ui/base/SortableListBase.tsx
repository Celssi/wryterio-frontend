'use client';

import { Box, BoxProps } from '@chakra-ui/react';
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

export interface SortableListBaseProps<T extends { id: string }> extends BoxProps {
  items: T[];
  onReorderAction: (reorderedIds: string[]) => Promise<void>;
  renderItemAction: (item: T) => React.ReactNode;
  listStyles?: {
    padding?: BoxProps['pl'];
    margin?: BoxProps['mt'];
    borderStyle?: BoxProps['borderLeft'];
    borderColor?: BoxProps['borderColor'];
  };
}

const DEFAULT_LIST_STYLES = {};

export function SortableListBase<T extends { id: string }>({
  items,
  onReorderAction,
  renderItemAction,
  listStyles = DEFAULT_LIST_STYLES,
  ...props
}: SortableListBaseProps<T>) {
  // Configure drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
    useSensor(TouchSensor)
  );

  // Handle drag end to reorder items
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex(item => item.id === active.id);
      const newIndex = items.findIndex(item => item.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = arrayMove(
          items.map(item => item.id),
          oldIndex,
          newIndex
        );
        onReorderAction(newOrder).catch(error => {
          console.error('Error reordering items:', error);
        });
      }
    }
  };

  if (!items || items.length === 0) {
    return null;
  }

  // Default styles if not provided
  const {
    padding = { base: 1, md: 3 },
    margin = { base: 2, md: 3 },
    borderStyle = { base: '1px solid', md: '2px solid' },
    borderColor = { base: 'rgba(160, 174, 192, 0.3)', md: 'rgba(160, 174, 192, 0.35)' },
  } = listStyles;

  return (
    <Box
      pl={padding}
      mt={margin}
      pt={1}
      borderLeft={borderStyle}
      borderColor={borderColor}
      position="relative"
      width="100%"
      {...props}
    >
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
          {items.map(item => renderItemAction(item))}
        </SortableContext>
      </DndContext>
    </Box>
  );
}
