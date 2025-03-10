import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { ReactNode } from 'react';
import { BookMarked, ChevronRight, Trash2 } from 'lucide-react';

export interface BookItemProps {
  id: string;
  title: string;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onDelete?: (id: string) => void;
  children?: ReactNode;
}

export const BookItem = ({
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

  return (
    <Box>
      <Button
        variant={isActive ? 'solid' : 'ghost'}
        justifyContent="space-between"
        onClick={() => {
          onSelect(id);
          if (!isExpanded) {
            onToggleExpand(id);
          }
        }}
        role="group"
        size="md"
        py={{ base: 2, md: 3 }}
        px={{ base: 2, md: 3 }}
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
        pl={isActive ? 4 : 3}
        transition="all 0.2s"
        className="book-item"
      >
        <Flex align="center" width="100%">
          {isActive && (
            <Box
              position="absolute"
              left="0"
              top="25%"
              height="50%"
              width="2px"
              bgGradient={colors.activeIndicatorGradient || 'linear(to-b, teal.200, teal.500)'}
              borderRightRadius="full"
            />
          )}
          <Box mr={2} display="inline-flex" alignItems="center" flexShrink={0}>
            <BookMarked
              size={14}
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
            maxWidth="130px"
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            fontSize="sm"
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
              p={1}
              borderRadius="md"
              _hover={{
                bg: colorMode === 'dark' ? 'rgba(255, 0, 0, 0.15)' : 'rgba(255, 0, 0, 0.1)',
                color: colorMode === 'dark' ? 'red.300' : 'red.500',
              }}
              mr={1}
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
            onClick={e => {
              e.stopPropagation();
              onToggleExpand(id);
            }}
            ml={1}
            flexShrink={0}
            display="inline-flex"
            alignItems="center"
            cursor="pointer"
          >
            <ChevronRight size={14} />
          </Box>
        </Flex>
      </Button>

      {/* Collapsible chapters */}
      {isExpanded && (
        <Box
          pl={{ base: 2, md: 6 }}
          mt={{ base: 0, md: 1 }}
          borderLeft="1px"
          borderColor={colors.borderColor}
        >
          {children}
        </Box>
      )}
    </Box>
  );
};
