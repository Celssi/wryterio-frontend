import { useColorModeHelpers } from '@/components/editor/hooks/useColorModeHelpers';
import { useLocalization } from '@/hooks/useLocalization';
import { getCompletionBgColor, getCompletionTextColor } from '@/utils/colorUtils';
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
      direction="column"
      fontSize={compact ? 'xs' : 'sm'}
      color={colors.mutedTextColor}
      alignItems="flex-end"
      {...props}
    >
      <Flex alignItems="center" justifyContent="center" width="100%">
        <Text fontWeight="medium" whiteSpace="nowrap">
          {currentWordCount.toLocaleString()}
          {hasTarget && (
            <Text as="span">
              {' '}
              / {parsedTargetCount.toLocaleString()} {t('editor.words') || 'words'}
            </Text>
          )}
        </Text>
      </Flex>

      {/* Completion percentage */}
      {hasTarget && showPercentage && (
        <Box
          fontSize={compact ? 'xxs' : 'xs'}
          mt={1}
          bg={getCompletionBgColor(completion, isDark)}
          color={getCompletionTextColor(completion, isDark, colors.mutedTextColor)}
          px={2}
          py={0.5}
          borderRadius="full"
          alignSelf="center"
          whiteSpace="nowrap"
        >
          {Math.round(completion * 100)}% {t('editor.complete') || 'complete'}
        </Box>
      )}
    </Flex>
  );
};
