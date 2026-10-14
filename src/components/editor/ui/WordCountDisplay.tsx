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

function parseTargetWordCount(targetWordCount?: string | number) {
  if (targetWordCount === undefined || targetWordCount === null || targetWordCount === '') {
    return 0;
  }
  const parsed = parseInt(targetWordCount.toString(), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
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

  const parsedTargetCount = parseTargetWordCount(targetWordCount);
  const hasTarget = parsedTargetCount > 0;
  const completion = hasTarget ? currentWordCount / parsedTargetCount : 0;
  const isGoalReached = hasTarget && currentWordCount >= parsedTargetCount;
  const completionPercent = Math.min(100, Math.round(completion * 100));
  const formattedCurrent = currentWordCount.toLocaleString();
  const formattedTarget = parsedTargetCount.toLocaleString();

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
      {isGoalReached ? (
        <Box
          fontSize={compact ? 'xxs' : 'xs'}
          bg={getCompletionBgColor(1, isDark)}
          color={getCompletionTextColor(1, isDark, colors.mutedTextColor)}
          px={2}
          py={0.5}
          borderRadius="full"
          whiteSpace="nowrap"
          transition="all 0.3s ease"
        >
          {t('editor.goalReached', { current: formattedCurrent, target: formattedTarget })}
        </Box>
      ) : (
        <>
          <Text
            fontWeight="medium"
            whiteSpace="nowrap"
            css={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formattedCurrent}
            {hasTarget && <Text as="span"> / {formattedTarget}</Text>}
            &nbsp;{t('editor.words') || 'words'}
          </Text>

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
              {completionPercent}% {t('editor.complete') || 'complete'}
            </Box>
          )}
        </>
      )}
    </Flex>
  );
};
