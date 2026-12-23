'use client';

import { ChapterStatusIcon } from '@/components/ui/elements/ChapterStatusIcon';
import { ItemOverflowMenu } from '@/components/ui/elements/ItemOverflowMenu';
import { useThemeValues } from '@/components/ui/providers';
import { countWords } from '@/utils/wordCountUtils';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import React, { useState } from 'react';

export interface SortableItemBaseProps {
  id: string;
  title: string;
  isActive: boolean;
  content?: string;
  targetWordCount?: string | number;
  onSelectAction: (id: string) => Promise<void>;
  onDeleteAction?: (id: string) => Promise<void>;
  onDuplicateAction?: (id: string) => void;
  className?: string;
  style?: React.CSSProperties;
  rightActions?: React.ReactNode;
  leftMargin?: string | Record<string, string>;
}

export const SortableItemBase: React.FC<SortableItemBaseProps> = ({
  id,
  title,
  isActive,
  content = '',
  targetWordCount,
  onSelectAction,
  onDeleteAction,
  onDuplicateAction,
  rightActions,
  leftMargin = 1,
  ...props
}) => {
  const { colors } = useThemeValues();
  const [isSelecting, setIsSelecting] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    zIndex: isDragging ? 2 : 1,
    ...props.style,
  } as React.CSSProperties;

  const handleSelect = async () => {
    if (isSelecting) return;
    setIsSelecting(true);
    try {
      await onSelectAction(id);
    } catch (error) {
      console.error('Error selecting chapter:', error);
    } finally {
      setIsSelecting(false);
    }
  };

  return (
    <Flex
      ref={setNodeRef}
      style={style}
      align="center"
      mb={2}
      maxWidth="100%"
      width="100%"
      overflow="hidden"
      {...attributes}
    >
      <Box
        {...listeners}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        p={1}
        cursor="grab"
        borderRadius="md"
        _active={{ cursor: 'grabbing' }}
        opacity={0.5}
        _hover={{ opacity: 0.9, bg: colors.tabHoverBg }}
        transition="all 0.15s ease"
        mr={leftMargin}
        touchAction="none"
        userSelect="none"
        style={{
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
        }}
      >
        <GripVertical size={15} />
      </Box>

      <Flex
        align="center"
        flex={1}
        minW={0}
        height="48px"
        minHeight="48px"
        borderRadius="md"
        bg={isActive ? colors.sortableItemActiveBg : 'transparent'}
        color={isActive ? colors.sortableItemActiveColor : colors.textColor}
        _hover={{
          bg: isActive ? colors.sortableItemActiveHoverBg : colors.sortableItemInactiveHoverBg,
        }}
        _before={
          isActive
            ? {
                content: '""',
                position: 'absolute',
                left: 0,
                top: '20%',
                bottom: '20%',
                width: '2px',
                borderRadius: '0 3px 3px 0',
                bg: colors.accentColor,
              }
            : undefined
        }
        position="relative"
        overflow="hidden"
        transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
        px="3"
      >
        <Button
          variant="ghost"
          justifyContent="flex-start"
          onClick={handleSelect}
          size="sm"
          py={{ base: 2, md: 3 }}
          px={0}
          height="100%"
          minHeight="100%"
          flex={1}
          minW={0}
          borderRadius="md"
          fontWeight={isActive ? 'medium' : 'normal'}
          fontSize={{ base: 'xs', md: 'sm' }}
          bg="transparent"
          color="inherit"
          _hover={{ bg: 'transparent' }}
          overflow="hidden"
          textAlign="left"
          disabled={isSelecting}
        >
          <Flex align="center" width="100%">
            <Box display="inline-flex" mr={{ base: 1.5, md: 2 }} alignItems="center" flexShrink={0}>
              <ChapterStatusIcon
                wordCount={countWords(content || '')}
                targetWordCount={targetWordCount}
                hasContent={!!content}
                size={14}
              />
            </Box>
            <Text
              flex="1"
              overflow="hidden"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              fontSize={{ base: 'xs', md: 'sm' }}
            >
              {title}
            </Text>
          </Flex>
        </Button>

        {(onDeleteAction || onDuplicateAction) && (
          <Box ml={2} flexShrink={0}>
            <ItemOverflowMenu
              onDelete={() => {
                if (!onDeleteAction) return;
                onDeleteAction(id).catch(error => {
                  console.error('Error deleting chapter:', error);
                });
              }}
              onDuplicate={onDuplicateAction ? () => onDuplicateAction(id) : undefined}
            />
          </Box>
        )}
      </Flex>

      {rightActions}
    </Flex>
  );
};
