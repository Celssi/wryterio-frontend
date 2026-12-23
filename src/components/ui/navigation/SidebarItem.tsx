'use client';

import { useThemeValues } from '@/components/ui';
import { ItemOverflowMenu } from '@/components/ui/elements/ItemOverflowMenu';
import { Box, Button, Flex, FlexProps, IconButton, Text } from '@chakra-ui/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { ReactNode, useState } from 'react';

function sidebarButtonStyles(
  isActive: boolean,
  colors: ReturnType<typeof useThemeValues>['colors']
): FlexProps {
  return {
    height: 'auto',
    width: '100%',
    px: 3,
    py: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 'md',
    position: 'relative',
    cursor: 'pointer',
    transition: 'all 0.2s',
    bg: isActive ? colors.sidebarItemActiveBg : 'transparent',
    color: isActive ? colors.sidebarItemActiveColor : colors.textColor,
    _hover: {
      bg: isActive ? colors.sidebarItemActiveHoverBg : colors.sidebarItemInactiveHoverBg,
      transform: 'none',
    },
    _before: {
      content: isActive ? '""' : 'none',
      position: 'absolute',
      left: 0,
      top: '10%',
      bottom: '10%',
      width: '3px',
      borderRadius: '0 4px 4px 0',
      bg: colors.accentColor,
      boxShadow: colors.sidebarItemActiveIndicatorShadow,
    },
  };
}

function SidebarItemActions({
  hasChildren,
  isExpanded,
  isHovered,
  isActive,
  onToggleExpand,
  onDelete,
  colors,
}: {
  hasChildren: boolean;
  isExpanded: boolean;
  isHovered: boolean;
  isActive: boolean;
  onToggleExpand?: () => void;
  onDelete?: () => void;
  colors: ReturnType<typeof useThemeValues>['colors'];
}) {
  return (
    <Flex alignItems="center" opacity={isHovered || isActive ? 1 : 0.6} flexShrink={0}>
      {hasChildren && onToggleExpand && (
        <IconButton
          variant="ghost"
          size="xs"
          minW="auto"
          h="auto"
          p={1}
          onClick={e => {
            e.stopPropagation();
            onToggleExpand();
          }}
          color={colors.mutedTextColor}
          _hover={{ bg: colors.expandButtonHoverBg }}
        >
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </IconButton>
      )}

      {onDelete && (
        <Box
          ml={1}
          opacity={isHovered || isActive ? 1 : 0}
          transition="opacity 0.2s"
          onClick={e => e.stopPropagation()}
        >
          <ItemOverflowMenu onDelete={onDelete} />
        </Box>
      )}
    </Flex>
  );
}

export interface SidebarItemProps extends FlexProps {
  icon?: ReactNode;
  label: string;
  isActive?: boolean;
  isExpanded?: boolean;
  hasChildren?: boolean;
  level?: number;
  onToggleExpand?: () => void;
  onDelete?: () => void;
  onSelect?: () => void;
  childItems?: ReactNode;
}

export const SidebarItem = ({
  icon,
  label,
  isActive = false,
  isExpanded = false,
  hasChildren = false,
  level = 0,
  onToggleExpand,
  onDelete,
  onSelect,
  childItems,
  ...props
}: SidebarItemProps) => {
  const { colors } = useThemeValues();
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const indent = level * 16;
  const buttonStyles = sidebarButtonStyles(isActive, colors);

  return (
    <Flex direction="column" width="100%" overflow="hidden" position="relative" {...props}>
      <Flex
        {...buttonStyles}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        marginInlineStart={`${indent}px`}
        marginRight="0"
      >
        <Button
          variant="ghost"
          height="auto"
          flex="1"
          minW={0}
          px={0}
          py={0}
          justifyContent="flex-start"
          bg="transparent"
          color="inherit"
          _hover={{ bg: 'transparent', transform: 'none' }}
          onClick={onSelect}
        >
          <Flex alignItems="center" overflow="hidden" flex="1">
            {icon && (
              <Box
                mr={2}
                color={isActive ? colors.accentColor : colors.mutedTextColor}
                opacity={isActive ? 1 : 0.7}
                flexShrink={0}
              >
                {icon}
              </Box>
            )}

            <Text
              fontSize="sm"
              fontWeight={isActive ? 'medium' : 'normal'}
              overflow="hidden"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              opacity={isActive ? 1 : 0.9}
              transition="all 0.2s"
            >
              {label}
            </Text>
          </Flex>
        </Button>

        <SidebarItemActions
          hasChildren={hasChildren}
          isExpanded={isExpanded}
          isHovered={isHovered}
          isActive={isActive}
          onToggleExpand={onToggleExpand}
          onDelete={onDelete}
          colors={colors}
        />
      </Flex>

      {isExpanded && childItems && (
        <Box
          mt={1}
          transition="all 0.2s"
          opacity={isExpanded ? 1 : 0}
          maxHeight={isExpanded ? '1000px' : '0'}
          overflow={isExpanded ? 'visible' : 'hidden'}
          position="relative"
          _before={{
            content: '""',
            position: 'absolute',
            left: `${indent + 12}px`,
            top: 0,
            bottom: 0,
            width: '1px',
            bg: colors.sidebarItemExpandedLineBg,
          }}
        >
          {childItems}
        </Box>
      )}
    </Flex>
  );
};
