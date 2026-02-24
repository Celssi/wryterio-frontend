'use client';

import { Textarea } from '@/components/ui/elements';
import { useThemeValues } from '@/components/ui/providers';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { useLocalization } from '@/hooks';
import { Box, Flex, VStack } from '@chakra-ui/react';
import { Edit2, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export interface MarkdownTextareaProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  minHeight?: string;
  /** Use compact mode for the preview (smaller typography) */
  compactPreview?: boolean;
  /** Optional id for the textarea */
  id?: string;
}

export const MarkdownTextarea: React.FC<MarkdownTextareaProps> = ({
  value,
  onChange,
  placeholder,
  minHeight = '120px',
  compactPreview = true,
  id,
}) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const [isEditing, setIsEditing] = useState(!value.trim());
  const hasContent = value.trim().length > 0;

  useEffect(() => {
    if (!value.trim()) setIsEditing(true);
  }, [value]);

  return (
    <VStack gap={3} alignItems="stretch" w="full">
      {isEditing ? (
        <Box w="full">
          {hasContent && (
            <Flex justify="flex-end" mb={2}>
              <Box
                as="button"
                type="button"
                onClick={() => setIsEditing(false)}
                display="flex"
                alignItems="center"
                gap={2}
                fontSize="sm"
                color={colors.accentColor}
                _hover={{ opacity: 0.8 }}
                cursor="pointer"
                bg="transparent"
                border="none"
                p={1}
              >
                <Eye size={14} />
                {t('editor.markdownField.preview')}
              </Box>
            </Flex>
          )}
          <Textarea
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            minHeight={minHeight}
          />
        </Box>
      ) : (
        <Box
          p={3}
          borderRadius="md"
          bg={colors.contentBgColor}
          border="1px solid"
          borderColor={colors.borderColor}
          fontSize="sm"
          minHeight={minHeight}
          position="relative"
        >
          <Flex justify="flex-end" mb={2}>
            <Box
              as="button"
              type="button"
              onClick={() => setIsEditing(true)}
              display="flex"
              alignItems="center"
              gap={2}
              fontSize="sm"
              color={colors.accentColor}
              _hover={{ opacity: 0.8 }}
              cursor="pointer"
              bg="transparent"
              border="none"
              p={1}
            >
              <Edit2 size={14} />
              {t('editor.markdownField.edit')}
            </Box>
          </Flex>
          {hasContent ? (
            <MarkdownRenderer content={value} compact={compactPreview} />
          ) : (
            <Box
              as="button"
              type="button"
              onClick={() => setIsEditing(true)}
              color={colors.inputPlaceholderColor}
              fontSize="sm"
              textAlign="left"
              w="full"
              p={2}
              cursor="pointer"
              bg="transparent"
              border="none"
              _hover={{ color: colors.accentColor }}
            >
              {placeholder || t('editor.placeholders.chapterDescription')}
            </Box>
          )}
        </Box>
      )}
    </VStack>
  );
};

MarkdownTextarea.displayName = 'MarkdownTextarea';
