'use client';

import { Textarea } from '@/components/ui/elements';
import { useThemeValues } from '@/components/ui/providers';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { useLocalization } from '@/hooks';
import { Box, Button, Flex, VStack } from '@chakra-ui/react';
import { Edit2, Eye } from 'lucide-react';
import React, { useState } from 'react';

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
  const [isEditingOverride, setIsEditingOverride] = useState<boolean | null>(null);
  const hasContent = value.trim().length > 0;
  const isEditing = isEditingOverride ?? !hasContent;

  return (
    <VStack gap={3} alignItems="stretch" w="full">
      {isEditing ? (
        <Box w="full">
          {hasContent && (
            <Flex justify="flex-end" mb={2}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditingOverride(false)}
                display="flex"
                alignItems="center"
                gap={2}
                fontSize="sm"
                color={colors.accentColor}
                _hover={{ opacity: 0.8 }}
                bg="transparent"
                p={1}
              >
                <Eye size={14} />
                {t('editor.markdownField.preview')}
              </Button>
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
        <Box w="full">
          <Flex justify="flex-end" mb={2}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditingOverride(true)}
              display="flex"
              alignItems="center"
              gap={2}
              fontSize="sm"
              color={colors.accentColor}
              _hover={{ opacity: 0.8 }}
              bg="transparent"
              p={1}
            >
              <Edit2 size={14} />
              {t('editor.markdownField.edit')}
            </Button>
          </Flex>
          <Box
            p={3}
            borderRadius="md"
            bg={colors.contentBgColor}
            border="1px solid"
            borderColor={colors.borderColor}
            fontSize="sm"
            minHeight={minHeight}
          >
            {hasContent ? (
              <MarkdownRenderer content={value} compact={compactPreview} />
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditingOverride(true)}
                color={colors.inputPlaceholderColor}
                fontSize="sm"
                textAlign="left"
                w="full"
                justifyContent="flex-start"
                p={2}
                h="auto"
                minH="auto"
                _hover={{ color: colors.accentColor }}
              >
                {placeholder || t('editor.placeholders.chapterDescription')}
              </Button>
            )}
          </Box>
        </Box>
      )}
    </VStack>
  );
};

MarkdownTextarea.displayName = 'MarkdownTextarea';
