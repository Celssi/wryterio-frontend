'use client';

import { useThemeValues } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
import { Box, Menu, Portal } from '@chakra-ui/react';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import { MouseEvent, PointerEvent } from 'react';

function stopRowActivation(event: MouseEvent | PointerEvent) {
  event.stopPropagation();
}

export interface ItemOverflowMenuProps {
  onDelete: () => void;
  deleteLabel?: string;
}

export function ItemOverflowMenu({ onDelete, deleteLabel }: ItemOverflowMenuProps) {
  const { colors } = useThemeValues();
  const { t } = useLocalization();
  const moreLabel = t('editor.tooltips.moreActions');
  const resolvedDeleteLabel = deleteLabel || t('editor.actions.delete');

  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Box
          as="span"
          role="button"
          tabIndex={0}
          aria-label={moreLabel}
          title={moreLabel}
          color={colors.mutedTextColor}
          minW={{ base: '40px', md: '36px' }}
          minH={{ base: '40px', md: '36px' }}
          display="inline-flex"
          alignItems="center"
          justifyContent="center"
          borderRadius="md"
          cursor="pointer"
          onClick={stopRowActivation}
          onPointerDown={stopRowActivation}
          _hover={{ bg: colors.expandButtonHoverBg }}
        >
          <MoreHorizontal size={16} />
        </Box>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner onClick={stopRowActivation} onPointerDown={stopRowActivation}>
          <Menu.Content minW="160px" bg={colors.contentBgColor} borderColor={colors.borderColor}>
            <Menu.Item value="delete" color={colors.deleteButtonColor} onSelect={() => onDelete()}>
              <Trash2 size={14} />
              {resolvedDeleteLabel}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
