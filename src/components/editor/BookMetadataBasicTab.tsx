'use client';

import { Input, Textarea, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { getWordCountStatusColor } from '@/utils/statusColorUtils';
import { countBookWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Field, Flex, Separator, Text, VStack } from '@chakra-ui/react';

interface BookMetadataBasicTabProps extends BoxProps {
  title: string;
  author: string;
  description: string;
  targetWordCount: string;
  book: Book;
  onTitleChangeAction: (title: string) => void;
  onAuthorChangeAction: (author: string) => void;
  onDescriptionChangeAction: (description: string) => void;
  onTargetWordCountChangeAction: (targetWordCount: string) => void;
}

export const BookMetadataBasicTab = ({
  title,
  author,
  description,
  targetWordCount,
  book,
  onTitleChangeAction,
  onAuthorChangeAction,
  onDescriptionChangeAction,
  onTargetWordCountChangeAction,
}: BookMetadataBasicTabProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();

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
    colors.activeTabColor
  );

  return (
    <VStack gap={4} p={4} maxW="800px">
      <Input
        value={title}
        onChange={e => onTitleChangeAction(e.target.value)}
        placeholder={t('editor.placeholders.bookTitle')}
        label={t('editor.placeholders.bookTitle')}
        color={colors.headingColor}
        textOverflow="ellipsis"
      />

      <Input
        value={author}
        onChange={e => onAuthorChangeAction(e.target.value)}
        placeholder={t('editor.placeholders.bookAuthor')}
        label={t('editor.placeholders.bookAuthor')}
        textOverflow="ellipsis"
      />

      <Field.Root>
        <Field.Label>{t('editor.placeholders.bookDescription')}</Field.Label>
        <Textarea
          value={description}
          onChange={e => onDescriptionChangeAction(e.target.value)}
          placeholder={t('editor.placeholders.bookDescription')}
          minHeight="120px"
        />
      </Field.Root>

      <Separator />

      <Flex gap={4} direction={{ base: 'column', md: 'row' }} w="full">
        <Input
          value={targetWordCount}
          onChange={e => onTargetWordCountChangeAction(e.target.value)}
          placeholder={t('editor.placeholders.targetWordCount')}
          label={t('editor.placeholders.targetWordCount')}
          textOverflow="ellipsis"
          type="number"
        />

        <Field.Root>
          <Field.Label mb={2}>{t('editor.bookWordCount')}</Field.Label>
          <Text fontWeight="bold" color={wordCountColor}>
            {totalWordCount.toLocaleString()}
          </Text>
        </Field.Root>
      </Flex>

      {targetWordCount && !isNaN(targetCount) && targetCount > 0 && (
        <Box mt={1} mb={3} w="full">
          <Box
            width="full"
            height="8px"
            bg={colors.wordCountBg}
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
            {progressPercentage}% {t('editor.complete')}
          </Text>
        </Box>
      )}
    </VStack>
  );
};
