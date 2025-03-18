'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Book } from '@/models';
import { countBookWords } from '@/utils/textUtils';
import { Box, BoxProps, Button, Flex, Input, Text } from '@chakra-ui/react';
import { BookOpen, FileQuestion, Skull, User } from 'lucide-react';
import Link from 'next/link';

interface BookHeaderProps extends BoxProps {
  bookTitle: string;
  isDangerMode: boolean;
  book: Book;
  onBookTitleChange: (title: string) => Promise<void>;
  onToggleDangerMode: () => void;
}

export const BookHeader = ({
  bookTitle,
  isDangerMode,
  book,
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

          {/* Word count display */}
          {book && (
            <Flex
              direction="column"
              fontSize="sm"
              color={colors.mutedTextColor}
              ml="auto"
              mr={4}
              display={{ base: 'none', md: 'flex' }}
              alignItems="flex-end"
              minW="150px"
              pl={4}
            >
              <Flex alignItems="center" justifyContent="flex-end" width="100%">
                <Text fontWeight="medium" whiteSpace="nowrap">
                  {countBookWords(book.chapters).toLocaleString()}
                  {book.targetWordCount && (
                    <Text as="span">
                      {' '}
                      / {parseInt(book.targetWordCount, 10).toLocaleString()}{' '}
                      {t('editor.words') || 'words'}
                    </Text>
                  )}
                </Text>
              </Flex>

              {/* Completion percentage - repositioned */}
              {book.targetWordCount && (
                <Box
                  fontSize="xs"
                  mt={1}
                  bg={(() => {
                    const completion =
                      countBookWords(book.chapters) / parseInt(book.targetWordCount, 10);
                    if (completion >= 0.9 && completion <= 1.1) {
                      // Good progress - within 10%
                      return isDark ? 'green.800' : 'green.100';
                    } else if (completion >= 0.8 && completion < 0.9) {
                      // Under target - 10-20% below
                      return isDark ? 'yellow.800' : 'yellow.100';
                    } else if (completion > 1.1 && completion <= 1.2) {
                      // Over target - 10-20% above
                      return isDark ? 'blue.800' : 'blue.100';
                    } else if (completion < 0.8) {
                      // Far under target - more than 20% below
                      return isDark ? 'red.800' : 'red.100';
                    } else if (completion > 1.2) {
                      // Far over target - more than 20% above
                      return isDark ? 'purple.800' : 'purple.100';
                    }
                    return isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.05)';
                  })()}
                  color={(() => {
                    const completion =
                      countBookWords(book.chapters) / parseInt(book.targetWordCount, 10);
                    if (completion >= 0.9 && completion <= 1.1) {
                      return isDark ? 'green.200' : 'green.800';
                    } else if (completion >= 0.8 && completion < 0.9) {
                      return isDark ? 'yellow.200' : 'yellow.800';
                    } else if (completion > 1.1 && completion <= 1.2) {
                      return isDark ? 'blue.200' : 'blue.800';
                    } else if (completion < 0.8) {
                      return isDark ? 'red.200' : 'red.800';
                    } else if (completion > 1.2) {
                      return isDark ? 'purple.200' : 'purple.800';
                    }
                    return colors.mutedTextColor;
                  })()}
                  px={2}
                  py={0.5}
                  borderRadius="full"
                  alignSelf="flex-end"
                  whiteSpace="nowrap"
                >
                  {Math.round(
                    (countBookWords(book.chapters) / parseInt(book.targetWordCount, 10)) * 100
                  )}
                  % {t('editor.complete') || 'complete'}
                </Box>
              )}
            </Flex>
          )}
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
