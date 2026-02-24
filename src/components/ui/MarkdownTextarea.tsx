'use client';

import { Textarea } from '@/components/ui/elements';
import { useThemeValues } from '@/components/ui/providers';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { Box, VStack } from '@chakra-ui/react';
import React from 'react';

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
  const { colors } = useThemeValues();

  return (
    <VStack gap={3} alignItems="stretch" w="full">
      <Textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minHeight={minHeight}
      />
      {value.trim() && (
        <Box
          p={3}
          borderRadius="md"
          bg={colors.contentBgColor}
          border="1px solid"
          borderColor={colors.borderColor}
          fontSize="sm"
        >
          <MarkdownRenderer content={value} compact={compactPreview} />
        </Box>
      )}
    </VStack>
  );
};

MarkdownTextarea.displayName = 'MarkdownTextarea';
