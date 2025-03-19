'use client';

import { useColorMode, useThemeValues } from '@/components/ui';
import { Box, Button, ButtonProps, Flex, FlexProps, IconButton, Text } from '@chakra-ui/react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import { ReactNode, useState } from 'react';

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
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const isDark = colorMode === 'dark';
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const indent = level * 16;

  const buttonStyles: ButtonProps = {
    variant: 'ghost',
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
    bg: isActive ? (isDark ? 'rgba(20, 120, 130, 0.3)' : 'rgba(49, 151, 149, 0.1)') : 'transparent',
    color: isActive ? colors.accentColor : colors.textColor,
    _hover: {
      bg: isDark
        ? isActive
          ? 'rgba(20, 120, 130, 0.4)'
          : 'rgba(45, 55, 72, 0.4)'
        : isActive
          ? 'rgba(49, 151, 149, 0.2)'
          : 'rgba(237, 242, 247, 0.8)',
      transform: 'none', // Prevent any transform on hover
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
      boxShadow: `0 0 8px ${isDark ? 'rgba(79, 209, 197, 0.5)' : 'rgba(49, 151, 149, 0.3)'}`,
    },
  };

  return (
    <Flex direction="column" width="100%" overflow="hidden" position="relative" {...props}>
      <Button
        {...buttonStyles}
        onClick={onSelect}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        marginInlineStart={`${indent}px`}
        marginRight="0"
        transform="none !important"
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

        <Flex alignItems="center" opacity={isHovered || isActive ? 1 : 0.6} flexShrink={0}>
          {hasChildren && onToggleExpand && (
            <IconButton
              aria-label={isExpanded ? 'Collapse' : 'Expand'}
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
              _hover={{ bg: isDark ? 'whiteAlpha.200' : 'blackAlpha.100' }}
            >
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </IconButton>
          )}

          {onDelete && (
            <IconButton
              aria-label="Delete"
              variant="ghost"
              size="xs"
              minW="auto"
              h="auto"
              p={1}
              ml={1}
              onClick={e => {
                e.stopPropagation();
                onDelete();
              }}
              color="red.400"
              opacity={isHovered ? 0.8 : 0}
              transition="opacity 0.2s"
              _hover={{
                bg: isDark ? 'rgba(254, 178, 178, 0.15)' : 'rgba(254, 178, 178, 0.25)',
                opacity: 1,
              }}
            >
              <Trash2 size={16} />
            </IconButton>
          )}
        </Flex>
      </Button>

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
            bg: isDark ? 'rgba(79, 209, 197, 0.2)' : 'rgba(49, 151, 149, 0.15)',
          }}
        >
          {childItems}
        </Box>
      )}
    </Flex>
  );
};
