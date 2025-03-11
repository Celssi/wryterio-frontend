import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { FileText, Trash2 } from 'lucide-react';

export interface ChapterItemProps {
  id: string;
  title: string;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const ChapterItem = ({ id, title, isActive, onSelect, onDelete }: ChapterItemProps) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();

  return (
    <Button
      variant={isActive ? 'solid' : 'ghost'}
      justifyContent="space-between"
      onClick={() => onSelect(id)}
      role="group"
      size="sm"
      py={{ base: 0, md: 1 }}
      px={{ base: 2, md: 3 }}
      width="100%"
      mt={1}
      borderRadius="md"
      fontWeight={isActive ? 'medium' : 'normal'}
      fontSize="xs"
      bg={
        isActive
          ? colorMode === 'dark'
            ? 'rgba(20, 120, 130, 0.2)'
            : 'rgba(226, 232, 240, 0.8)'
          : 'transparent'
      }
      color={isActive ? (colorMode === 'dark' ? 'teal.200' : 'teal.700') : colors.textColor}
      _hover={{
        bg: isActive
          ? colorMode === 'dark'
            ? 'rgba(20, 120, 130, 0.3)'
            : 'rgba(226, 232, 240, 0.9)'
          : colorMode === 'dark'
            ? 'rgba(45, 55, 72, 0.3)'
            : 'rgba(237, 242, 247, 0.8)',
      }}
      position="relative"
      overflow="hidden"
      transition="all 0.2s"
      textAlign="left"
    >
      <Flex align="center" width="calc(100% - 30px)">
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
        <Box display="inline-flex" mr={{ base: 1, md: 1.5 }} alignItems="center" flexShrink={0}>
          <FileText
            size={12}
            color={
              isActive
                ? colorMode === 'dark'
                  ? '#4FD1C5'
                  : '#2c7a7b'
                : colorMode === 'dark'
                  ? '#a0aec0'
                  : '#718096'
            }
          />
        </Box>
        <Text
          maxWidth={{ base: 'calc(100% - 30px)', md: '130px' }}
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
        >
          {title}
        </Text>
      </Flex>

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
          opacity={isActive ? 0.6 : 0.3}
          _groupHover={{ opacity: 0.8 }}
          transition="all 0.2s"
          display="inline-flex"
          alignItems="center"
          cursor="pointer"
          color={colorMode === 'dark' ? 'red.300' : 'red.500'}
        >
          <Trash2 size={10} />
        </Box>
      )}
    </Button>
  );
};
