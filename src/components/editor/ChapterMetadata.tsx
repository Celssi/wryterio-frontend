'use client';

import { Input, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Box, BoxProps, Flex } from '@chakra-ui/react';

interface ChapterMetadataProps extends BoxProps {
  title: string;
  targetWordCount?: string;
  onTitleChangeAction: (title: string) => void;
  onTargetWordCountChangeAction: (count: string) => void;
}

export const ChapterMetadata = ({
  title,
  targetWordCount,
  onTitleChangeAction,
  onTargetWordCountChangeAction,
  ...props
}: ChapterMetadataProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();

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
      <Flex gap={4} direction={{ base: 'column', md: 'row' }} p={2}>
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
    </Box>
  );
};
