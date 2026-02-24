'use client';

import { Input, MarkdownTextarea, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookOperationsStore, useBookStateStore } from '@/stores';
import { getWordCountStatusColor } from '@/utils/statusColorUtils';
import { countBookWords } from '@/utils/wordCountUtils';
import { Box, Field, Flex, Separator, Text, VStack } from '@chakra-ui/react';
import { observer } from 'mobx-react';

export const BookMetadataBasicTab = observer(() => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const { currentBook } = useBookStateStore();
  const bookOperationsStore = useBookOperationsStore();

  if (!currentBook) return null;

  // Calculate total word count for the book
  const totalWordCount = countBookWords(currentBook.chapters);

  // Calculate percentage for progress bar
  const targetCount = parseInt(currentBook.targetWordCount || '0', 10);
  const progressPercentage =
    !isNaN(targetCount) && targetCount > 0
      ? Math.min(100, Math.round((totalWordCount / targetCount) * 100))
      : 0;

  // Get color for word count status
  const wordCountColor = getWordCountStatusColor(
    totalWordCount,
    currentBook.targetWordCount || '',
    colors.activeTabColor
  );

  return (
    <VStack gap={4} p={4} maxW="800px">
      <Input
        value={currentBook.title}
        onChange={e => bookOperationsStore.updateBookTitle(e.target.value)}
        placeholder={t('editor.placeholders.bookTitle')}
        label={t('editor.placeholders.bookTitle')}
        color={colors.headingColor}
        textOverflow="ellipsis"
      />

      <Input
        value={currentBook.author || ''}
        onChange={e => bookOperationsStore.updateBookAuthor(e.target.value)}
        placeholder={t('editor.placeholders.bookAuthor')}
        label={t('editor.placeholders.bookAuthor')}
        textOverflow="ellipsis"
      />

      <Field.Root>
        <Field.Label>{t('editor.placeholders.bookDescription')}</Field.Label>
        <MarkdownTextarea
          value={currentBook.description || ''}
          onChange={e => bookOperationsStore.updateBookDescription(e.target.value)}
          placeholder={t('editor.placeholders.bookDescription')}
          minHeight="120px"
        />
      </Field.Root>

      <Separator w="full" mb="2" />

      <Flex gap={4} direction={{ base: 'column', md: 'row' }} w="full">
        <Input
          value={currentBook.targetWordCount || ''}
          onChange={e => bookOperationsStore.updateBookTargetWordCount(e.target.value)}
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

      {currentBook.targetWordCount && !isNaN(targetCount) && targetCount > 0 && (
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
});
