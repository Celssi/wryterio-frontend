import { useThemeValues } from '@/components/ui/providers';
import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';

import { createMarkdownComponents } from './markdownComponents';

interface MarkdownRendererProps {
  content: string;
  /** Use compact mode for description fields with smaller typography */
  compact?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, compact = false }) => {
  const { colors } = useThemeValues();
  const components = useMemo(() => createMarkdownComponents(colors, compact), [colors, compact]);

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>
      {content}
    </ReactMarkdown>
  );
};
