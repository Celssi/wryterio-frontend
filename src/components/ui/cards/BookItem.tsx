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
          py={{ base: 2.5, md: 3.5 }}
          px={{ base: 3, md: 4 }}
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
        >
          <Flex align="center" width="calc(100% - 30px)">
            {isActive && (
              <Box
                position="absolute"
                left="0"
                top="25%"
                height="50%"
                width="3px"
                bgGradient={colors.activeIndicatorGradient || 'linear(to-b, teal.200, teal.500)'}
                borderRightRadius="full"
              />
            )}
            <Box mr={2.5} display="inline-flex" alignItems="center" flexShrink={0}>
              <BookMarked
                size={16}
                color={
                  isActive
                    ? colorMode === 'dark'
                      ? '#76E4F7'
                      : '#0987A0'
                    : colorMode === 'dark'
                      ? '#63b3ed'
                      : '#3182ce'
                }
              />
            </Box>
            <Text
              maxWidth={{ base: 'calc(100% - 40px)', md: '160px' }}
              overflow="hidden"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              fontSize={{ base: 'sm', md: 'md' }}
            >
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
                p={1.5}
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
                cursor="pointer"
                color={colorMode === 'dark' ? 'red.300' : 'red.500'}
              >
                <Trash2 size={14} />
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
              p={1.5}
              ml={0.5}
              flexShrink={0}
              display="inline-flex"
              alignItems="center"
              cursor="pointer"
              borderRadius="full"
              _hover={{
                bg: colorMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              }}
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
