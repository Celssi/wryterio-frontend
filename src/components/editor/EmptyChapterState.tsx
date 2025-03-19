'use client';

import { EmptyState } from '@/components/ui/feedback/EmptyState';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, BoxProps } from '@chakra-ui/react';
import { FileText } from 'lucide-react';

interface EmptyChapterStateProps extends BoxProps {
  onCreateNewChapter: () => Promise<void>;
}

export const EmptyChapterState = ({ onCreateNewChapter, ...props }: EmptyChapterStateProps) => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      flex={1}
      h="100%"
      bg={colors.editorBgColor}
      color={colors.textColor}
      backgroundImage={elementStyles.editorGradient}
      {...props}
    >
      <EmptyState
        title={t('editor.noChapter.title')}
        description={t('editor.noChapter.description')}
        icon={FileText}
        actionText={t('editor.tooltips.addChapter')}
        onAction={onCreateNewChapter}
        variant="default"
        maxW="500px"
        p={10}
        bg="transparent"
        borderWidth="0"
      />
    </Box>
  );
};
