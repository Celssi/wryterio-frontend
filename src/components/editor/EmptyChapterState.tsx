'use client';

import { EmptyState, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Box, BoxProps } from '@chakra-ui/react';
import { FileText } from 'lucide-react';

interface EmptyChapterStateProps extends BoxProps {
  onCreateNewChapterAction: () => Promise<void>;
}

export const EmptyChapterState = ({
  onCreateNewChapterAction,
  ...props
}: EmptyChapterStateProps) => {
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
        onAction={onCreateNewChapterAction}
        variant="default"
        maxW="500px"
        p={10}
        bg="transparent"
        borderWidth="0"
      />
    </Box>
  );
};
