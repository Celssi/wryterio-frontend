'use client';

import { Input, MarkdownTextarea, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { slideDownTransition, slideDownVariants } from '@/lib/motion';
import { Box, BoxProps, Field, Flex, VStack } from '@chakra-ui/react';
import { motion } from 'framer-motion';

interface ChapterMetadataProps extends BoxProps {
  title: string;
  description?: string;
  targetWordCount?: string;
  onTitleChangeAction: (title: string) => void;
  onDescriptionChangeAction: (description: string) => void;
  onTargetWordCountChangeAction: (count: string) => void;
}

export const ChapterMetadata = ({
  title,
  description,
  targetWordCount,
  onTitleChangeAction,
  onDescriptionChangeAction,
  onTargetWordCountChangeAction,
  ...props
}: ChapterMetadataProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();

  return (
    <motion.div
      style={{ width: '100%' }}
      variants={slideDownVariants}
      initial="initial"
      animate="animate"
      transition={slideDownTransition}
    >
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
        <VStack gap={4} p={2} align="stretch">
          <Flex gap={4} direction={{ base: 'column', md: 'row' }}>
            <Input
              value={title}
              onChange={e => onTitleChangeAction(e.target.value)}
              placeholder={t('editor.placeholders.chapterTitle')}
              label={t('editor.placeholders.chapterTitle')}
              textOverflow="ellipsis"
            />

            <Input
              value={targetWordCount || ''}
              onChange={e => onTargetWordCountChangeAction(e.target.value)}
              placeholder={t('editor.placeholders.targetWordCount')}
              label={t('editor.placeholders.targetWordCount')}
              textOverflow="ellipsis"
            />
          </Flex>

          <Field.Root>
            <Field.Label>{t('editor.placeholders.chapterDescription')}</Field.Label>
            <MarkdownTextarea
              value={description || ''}
              onChange={e => onDescriptionChangeAction(e.target.value)}
              placeholder={t('editor.placeholders.chapterDescription')}
              minHeight="120px"
            />
          </Field.Root>
        </VStack>
      </Box>
    </motion.div>
  );
};
