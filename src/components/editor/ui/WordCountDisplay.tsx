import { useColorModeHelpers } from '@/components/editor/hooks';
import { useLocalization } from '@/hooks';
import { getCompletionBgColor, getCompletionTextColor } from '@/utils';
import { Box, Flex, FlexProps, Text } from '@chakra-ui/react';

interface WordCountDisplayProps extends FlexProps {
  currentWordCount: number;
  targetWordCount?: string | number;
  showPercentage?: boolean;
  compact?: boolean;
}

export const WordCountDisplay = ({
  currentWordCount,
  targetWordCount,
  showPercentage = true,
  compact = false,
  ...props
}: WordCountDisplayProps) => {
  const { isDark, colors } = useColorModeHelpers();
  const { t } = useLocalization();

  // Don't show percentage if there's no target
  const parsedTargetCount = targetWordCount ? parseInt(targetWordCount.toString(), 10) : 0;
  const hasTarget = !!targetWordCount && parsedTargetCount > 0;
  const completion = hasTarget ? currentWordCount / parsedTargetCount : 0;

  return (
    <Flex
      direction="row"
      fontSize={compact ? 'xs' : 'sm'}
      color={colors.mutedTextColor}
      alignItems="center"
      justifyContent="center"
      gap={2}
      flexWrap="wrap"
      {...props}
    >
      <Text fontWeight="medium" whiteSpace="nowrap" css={{ fontVariantNumeric: 'tabular-nums' }}>
        {currentWordCount.toLocaleString()}
        {hasTarget && <Text as="span"> / {parsedTargetCount.toLocaleString()}</Text>}
        &nbsp;{t('editor.words') || 'words'}
      </Text>

      {/* Completion percentage */}
      {hasTarget && showPercentage && (
        <Box
          fontSize={compact ? 'xxs' : 'xs'}
          bg={getCompletionBgColor(completion, isDark)}
          color={getCompletionTextColor(completion, isDark, colors.mutedTextColor)}
          px={2}
          py={0.5}
          borderRadius="full"
          whiteSpace="nowrap"
          transition="all 0.3s ease"
        >
          {Math.round(completion * 100)}% {t('editor.complete') || 'complete'}
        </Box>
      )}
    </Flex>
  );
};
