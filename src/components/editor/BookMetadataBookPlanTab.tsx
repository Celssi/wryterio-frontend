'use client';

import { MarkdownTextarea, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookMetadataStore, useBookStateStore } from '@/stores';
import { Box, Field, Text, VStack } from '@chakra-ui/react';
import { observer } from 'mobx-react';

export const BookMetadataBookPlanTab = observer(() => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const { currentBook } = useBookStateStore();
  const { updateBookPlan } = useBookMetadataStore();

  if (!currentBook) return null;

  const bookPlan = currentBook.bookPlan ?? '';

  const handleChange = (value: string) => {
    updateBookPlan(value);
  };

  return (
    <VStack gap={4} p={4} alignItems="start" w="full">
      <Box w="full" maxW="900px">
        <Text fontSize="sm" color={colors.mutedTextColor} mb={2}>
          {t('editor.bookPlan.description')}
        </Text>
        <Field.Root>
          <Field.Label>{t('editor.bookPlan.label')}</Field.Label>
          <MarkdownTextarea
            value={bookPlan}
            onChange={e => handleChange(e.target.value)}
            placeholder={t('editor.bookPlan.placeholder')}
            minHeight="400px"
          />
        </Field.Root>
      </Box>
    </VStack>
  );
});
