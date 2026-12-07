'use client';

import { useThemeValues } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import {
  getWordCountPercent,
  getWordCountStatus,
  isWordCountGoalMet,
} from '@/utils/wordCountUtils';
import { Box } from '@chakra-ui/react';
import { FileCheck, FileText } from 'lucide-react';

export interface ChapterStatusIconProps {
  wordCount: number;
  targetWordCount?: string | number | null;
  hasContent?: boolean;
  isActive?: boolean;
  size?: number;
}

/**
 * Chapter icon that shows how far the chapter is from its target word count.
 * The state is conveyed by colour, by icon shape (a check mark once the goal
 * is met) and by an accessible label / native tooltip.
 */
export function ChapterStatusIcon({
  wordCount,
  targetWordCount,
  hasContent = wordCount > 0,
  isActive = true,
  size = 16,
}: ChapterStatusIconProps) {
  const { colorMode } = useThemeValues();
  const { t } = useLocalization();

  const isDark = colorMode === 'dark';
  const status = getWordCountStatus(wordCount, targetWordCount, hasContent);
  const color = getStatusHexColor(wordCount, targetWordCount, isActive, isDark, hasContent);
  const percent = getWordCountPercent(wordCount, targetWordCount) ?? 0;
  const label = t(`editor.chapterStatus.${status}`, { percent });
  const StatusIcon = isWordCountGoalMet(status) ? FileCheck : FileText;

  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      role="img"
      aria-label={label}
      title={label}
      data-status={status}
    >
      <StatusIcon size={size} color={color} aria-hidden="true" />
    </Box>
  );
}
