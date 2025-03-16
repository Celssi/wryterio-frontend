'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, BoxProps, Button, Flex, Input } from '@chakra-ui/react';
import { BookOpen, Skull, FileQuestion, User } from 'lucide-react';
import Link from 'next/link';

interface BookHeaderProps extends BoxProps {
  bookTitle: string;
  isDangerMode: boolean;
  onBookTitleChange: (title: string) => Promise<void>;
  onToggleDangerMode: () => void;
}

export const BookHeader = ({
  bookTitle,
  isDangerMode,
  onBookTitleChange,
  onToggleDangerMode,
  ...props
}: BookHeaderProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  return (
    <Box position="relative" width="100%" {...props}>
      <Flex
        align="center"
        gap={0}
        justifyContent="space-between"
        borderColor={colors.borderColor}
        bg={colors.headerBg}
      >
        <Flex align="center" flex="1" p={4}>
          <Box
            display="inline-flex"
            alignItems="center"
            p={2}
            visibility={{ base: 'hidden', md: 'visible' }}
          >
            <BookOpen size={18} color={colors.iconColor} />
          </Box>
          <Input
            value={bookTitle}
            onChange={e => onBookTitleChange(e.target.value)}
            fontWeight="bold"
            fontSize="lg"
            placeholder={t('editor.placeholders.bookTitle')}
            bg={colors.inputBg}
            p={{ base: 1.5, md: 2.5 }}
            pl={{ base: 1, md: 3 }}
            border="1px"
            borderColor={colors.inputBorderColor}
            _hover={{ bg: colors.textareaHoverBg }}
            _focus={{
              boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
              bg: colors.textareaHoverBg,
              borderColor: colors.inputFocusBorderColor,
            }}
            borderRadius="md"
            color={colors.headingColor}
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            mr={2}
            ml={{ base: 2, md: 0 }}
          />
        </Flex>

        {/* Profile button */}
        <Link href="/profile" passHref>
          <Button
            display="flex"
            alignItems="center"
            p={2}
            mr={2}
            fontSize="sm"
            borderRadius="full"
            bg="transparent"
            border="1px"
            borderColor="gray.300"
            variant="ghost"
            _hover={{
              bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
            }}
            data-testid="profile-button"
          >
            <User size={16} />
          </Button>
        </Link>

        {/* Guide button */}
        <Link href="/guide" passHref>
          <Button
            display="flex"
            alignItems="center"
            p={2}
            mr={2}
            fontSize="sm"
            borderRadius="full"
            bg="transparent"
            border="1px"
            borderColor="gray.300"
            variant="ghost"
            _hover={{
              bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
            }}
            data-testid="guide-button"
          >
            <FileQuestion size={16} />
          </Button>
        </Link>

        {/* Danger mode button */}
        <Button
          display="flex"
          alignItems="center"
          p={2}
          mr={2}
          fontSize="sm"
          borderRadius="full"
          bg={isDangerMode ? 'red.500' : 'transparent'}
          border="1px"
          borderColor={isDangerMode ? 'red.500' : 'gray.300'}
          variant="ghost"
          _hover={{
            bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
          }}
          onClick={onToggleDangerMode}
          data-testid="danger-mode-button"
        >
          <Skull size={16} style={{ marginRight: isDangerMode ? 8 : 0 }} />
          {isDangerMode && 'Danger Mode Active'}
        </Button>
      </Flex>
      <Box
        position="absolute"
        bottom="-6px"
        left="28px"
        width="40px"
        height="2px"
        bgGradient={colors.accentGradient}
        borderRadius="full"
      />
    </Box>
  );
};
