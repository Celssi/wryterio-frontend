'use client';

import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, BoxProps, Field, Flex, Input } from '@chakra-ui/react';

interface ChapterMetadataProps extends BoxProps {
  title: string;
  targetWordCount?: string;
  onTitleChange: (title: string) => void;
  onTargetWordCountChange: (count: string) => void;
}

export const ChapterMetadata = ({
  title,
  targetWordCount,
  onTitleChange,
  onTargetWordCountChange,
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
      <Flex gap={4} flexDirection={{ base: 'column', md: 'row' }} p={2}>
        <Field.Root>
          <Field.Label>{t('editor.placeholders.chapterTitle')}</Field.Label>
          <Input
            value={title}
            onChange={e => onTitleChange(e.target.value)}
            placeholder={t('editor.placeholders.chapterTitle')}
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
        <Field.Root maxWidth={'200px'}>
          <Field.Label>{t('editor.placeholders.targetWordCount')}</Field.Label>
          <Input
            value={targetWordCount || ''}
            onChange={e => onTargetWordCountChange(e.target.value)}
            placeholder={t('editor.placeholders.targetWordCount')}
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
      </Flex>
    </Box>
  );
};
