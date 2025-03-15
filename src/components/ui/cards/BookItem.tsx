'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { BookMarked, ChevronRight, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { ReactNode, useState } from 'react';

export interface BookItemProps {
  id: string;
  title: string;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: (id: string) => Promise<void>;
  onToggleExpand: (id: string) => void;
  onDelete?: (id: string) => void;
  children?: ReactNode;
}

export const BookItem = observer(
  ({
    id,
    title,
    isActive,
    isExpanded,
    onSelect,
    onToggleExpand,
    onDelete,
    children,
  }: BookItemProps) => {
    const { colors } = useThemeValues();
    const { colorMode } = useColorMode();
    const [isSelecting, setIsSelecting] = useState(false);

    const handleSelect = async () => {
      if (isSelecting) return;
      setIsSelecting(true);
      try {
        await onSelect(id);
      } finally {
        setIsSelecting(false);
      }
    };

    return (
      <Box mb={2}>
        <Button
          variant={isActive ? 'solid' : 'ghost'}
          justifyContent="space-between"
          onClick={handleSelect}
          role="group"
          size="md"
          py={{ base: 3, md: 4 }}
          px="3"
          height="56px"
          minHeight="56px"
          width="100%"
          borderRadius="md"
          fontWeight={isActive ? 'semibold' : 'normal'}
          bg={
            isActive
              ? colorMode === 'dark'
                ? 'rgba(45, 55, 72, 0.4)'
                : 'rgba(226, 232, 240, 0.8)'
              : 'transparent'
          }
          color={isActive ? (colorMode === 'dark' ? 'cyan.100' : 'cyan.800') : colors.textColor}
          _hover={{
            bg: isActive
              ? colorMode === 'dark'
                ? 'rgba(45, 55, 72, 0.5)'
                : 'rgba(226, 232, 240, 0.9)'
              : colorMode === 'dark'
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(0, 0, 0, 0.04)',
            transform: isActive ? 'none' : 'translateX(5px)',
          }}
          position="relative"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          boxShadow={isActive ? 'inset 0 0 0 1px rgba(79, 209, 197, 0.3)' : 'none'}
          transition="all 0.2s"
          className="book-item"
          disabled={isSelecting}
          aria-label={title}
        >
          <Flex flex="1" align="center" overflow="hidden">
            <Box
              display="inline-flex"
              alignItems="center"
              mr={2}
              color={isActive ? (colorMode === 'dark' ? 'cyan.200' : 'cyan.700') : 'gray.500'}
            >
              <BookMarked size={16} />
            </Box>
            <Text overflow="hidden" textOverflow="ellipsis">
              {title}
            </Text>
          </Flex>

          <Flex>
            {onDelete && (
              <Box
                onClick={e => {
                  e.stopPropagation();
                  onDelete(id);
                }}
                p={2.5}
                minWidth="40px"
                minHeight="40px"
                borderRadius="md"
                _hover={{
                  bg: colorMode === 'dark' ? 'rgba(255, 0, 0, 0.15)' : 'rgba(255, 0, 0, 0.1)',
                  color: colorMode === 'dark' ? 'red.300' : 'red.500',
                }}
                opacity={isActive ? 0.6 : 0.3}
                _groupHover={{ opacity: 0.8 }}
                transition="all 0.2s"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                color={colorMode === 'dark' ? 'red.300' : 'red.500'}
                aria-label={`Delete ${title}`}
                role="button"
              >
                <Trash2 size={16} />
              </Box>
            )}
            <Box
              transform={isExpanded ? 'rotate(90deg)' : 'rotate(0)'}
              transition="transform 0.2s"
              onClick={async e => {
                e.stopPropagation();
                onToggleExpand(id);
                if (!isActive) {
                  setIsSelecting(true);
                  try {
                    await onSelect(id);
                  } finally {
                    setIsSelecting(false);
                  }
                }
              }}
              p={2.5}
              ml={0.5}
              minWidth="40px"
              minHeight="40px"
              flexShrink={0}
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              borderRadius="full"
              _hover={{
                bg: colorMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              }}
              aria-label={isExpanded ? `Collapse ${title}` : `Expand ${title}`}
              role="button"
            >
              <ChevronRight size={16} />
            </Box>
          </Flex>
        </Button>

        {isExpanded && (
          <Box
            pl={{ base: 0, md: 2 }}
            mt={{ base: 2, md: 2 }}
            mb={2}
            borderLeft="1px"
            borderColor={colors.borderColor}
            maxWidth="100%"
            overflow="hidden"
          >
            {children}
          </Box>
        )}
      </Box>
    );
  }
);
