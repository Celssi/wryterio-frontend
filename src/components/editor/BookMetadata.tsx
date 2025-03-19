'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Book } from '@/models';
import { getWordCountStatusColor } from '@/utils/statusColorUtils';
import { countBookWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Field, Flex, Input, Separator, Text, Textarea } from '@chakra-ui/react';

interface BookMetadataProps extends BoxProps {
  title: string;
  author?: string;
  description?: string;
  targetWordCount?: string;
  book: Book;
  onTitleChange: (title: string) => void;
  onAuthorChange: (author: string) => void;
  onDescriptionChange: (description: string) => void;
  onTargetWordCountChange: (targetWordCount: string) => void;
}

export const BookMetadata = ({
  title,
  author = '',
  description = '',
  targetWordCount = '',
  book,
  onTitleChange,
  onAuthorChange,
  onDescriptionChange,
  onTargetWordCountChange,
  ...props
}: BookMetadataProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Calculate total word count for the book
  const totalWordCount = countBookWords(book.chapters);

  // Calculate percentage for progress bar
  const targetCount = parseInt(targetWordCount, 10);
  const progressPercentage =
    !isNaN(targetCount) && targetCount > 0
      ? Math.min(100, Math.round((totalWordCount / targetCount) * 100))
      : 0;

  // Get color for word count status
  const wordCountColor = getWordCountStatusColor(
    totalWordCount,
    targetWordCount,
    isDark ? 'teal.200' : 'teal.600'
  );

  return (
    <Box
      p={{ base: 2, md: 5 }}
      borderBottom="1px"
      borderColor={colors.borderColor}
      borderRadius="sm"
      bg={colors.subHeaderBg}
      position="relative"
      zIndex="3"
      {...props}
    >
      <Flex gap={4} flexDirection="column" p={2}>
        <Field.Root>
          <Field.Label>{t('editor.placeholders.bookTitle')}</Field.Label>
          <Input
            value={title}
            onChange={e => onTitleChange(e.target.value)}
            placeholder={t('editor.placeholders.bookTitle')}
            fontWeight="semibold"
            fontSize="md"
            w="full"
            p={{ base: 1, md: 2.5 }}
            pl={{ base: 1.5, md: 3 }}
            border="1px"
            borderColor={colors.inputBorderColor}
            boxShadow={colors.inputBoxShadow}
            _hover={{ bg: colors.textareaHoverBg }}
            _focus={{
              boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
              bg: colors.textareaHoverBg,
              borderColor: colors.inputFocusBorderColor,
              outline: 'none',
            }}
            _placeholder={{
              color: colors.inputPlaceholderColor,
              opacity: 0.8,
            }}
            borderRadius="md"
            color={colors.headingColor}
            textOverflow="ellipsis"
            whiteSpace="nowrap"
          />
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('editor.placeholders.bookAuthor') || 'Author'}</Field.Label>
          <Input
            value={author}
            onChange={e => onAuthorChange(e.target.value)}
            placeholder={t('editor.placeholders.bookAuthor') || 'Author'}
            fontWeight="medium"
            fontSize="md"
            w="full"
            p={{ base: 1, md: 2.5 }}
            pl={{ base: 1.5, md: 3 }}
            border="1px"
            borderColor={colors.inputBorderColor}
            boxShadow={colors.inputBoxShadow}
            _hover={{ bg: colors.textareaHoverBg }}
            _focus={{
              boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
              bg: colors.textareaHoverBg,
              borderColor: colors.inputFocusBorderColor,
              outline: 'none',
            }}
            _placeholder={{
              color: colors.inputPlaceholderColor,
              opacity: 0.8,
            }}
            borderRadius="md"
            color={colors.headingColor}
            textOverflow="ellipsis"
            whiteSpace="nowrap"
          />
        </Field.Root>

        <Field.Root>
          <Field.Label>{t('editor.placeholders.bookDescription') || 'Description'}</Field.Label>
          <Textarea
            value={description}
            onChange={e => onDescriptionChange(e.target.value)}
            placeholder={t('editor.placeholders.bookDescription') || 'Description'}
            fontWeight="normal"
            fontSize="md"
            w="full"
            p={{ base: 1, md: 2.5 }}
            pl={{ base: 1.5, md: 3 }}
            border="1px"
            borderColor={colors.inputBorderColor}
            boxShadow={colors.inputBoxShadow}
            _hover={{ bg: colors.textareaHoverBg }}
            _focus={{
              boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
              bg: colors.textareaHoverBg,
              borderColor: colors.inputFocusBorderColor,
              outline: 'none',
            }}
            _placeholder={{
              color: colors.inputPlaceholderColor,
              opacity: 0.8,
            }}
            borderRadius="md"
            color={colors.textColor}
            minHeight="120px"
            resize="vertical"
          />
        </Field.Root>

        <Separator />

        <Flex gap={4} flexDirection={{ base: 'column', md: 'row' }}>
          <Field.Root flex="1">
            <Field.Label>
              {t('editor.placeholders.targetWordCount') || 'Target Word Count'}
            </Field.Label>
            <Input
              value={targetWordCount}
              onChange={e => onTargetWordCountChange(e.target.value)}
              placeholder={t('editor.placeholders.targetWordCount') || 'Target Word Count'}
              fontWeight="medium"
              fontSize="md"
              p={{ base: 1, md: 2.5 }}
              pl={{ base: 1.5, md: 3 }}
              border="1px"
              borderColor={colors.inputBorderColor}
              boxShadow={colors.inputBoxShadow}
              _hover={{ bg: colors.textareaHoverBg }}
              _focus={{
                boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                bg: colors.textareaHoverBg,
                borderColor: colors.inputFocusBorderColor,
                outline: 'none',
              }}
              _placeholder={{
                color: colors.inputPlaceholderColor,
                opacity: 0.8,
              }}
              borderRadius="md"
              color={colors.headingColor}
              textOverflow="ellipsis"
              type="number"
            />
          </Field.Root>

          <Field.Root flex="1">
            <Field.Label mb={2}>{t('editor.bookWordCount') || 'Current Word Count'}</Field.Label>
            <Text fontWeight="bold" color={wordCountColor}>
              {totalWordCount.toLocaleString()}
            </Text>
          </Field.Root>
        </Flex>

        {targetWordCount && !isNaN(targetCount) && targetCount > 0 && (
          <Box mt={1} mb={3}>
            <Box
              width="100%"
              height="8px"
              bg={isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
              borderRadius="full"
              overflow="hidden"
            >
              <Box
                width={`${progressPercentage}%`}
                height="100%"
                bg={
                  progressPercentage >= 100
                    ? 'green.500'
                    : progressPercentage >= 75
                      ? 'teal.500'
                      : progressPercentage >= 50
                        ? 'blue.500'
                        : progressPercentage >= 25
                          ? 'yellow.500'
                          : 'red.500'
                }
                transition="width 0.5s ease-in-out"
              />
            </Box>

            <Text fontSize="sm" color={colors.mutedTextColor} mt={2}>
              {progressPercentage}% {t('editor.complete') || 'complete'}
            </Text>
          </Box>
        )}
      </Flex>
    </Box>
  );
};
