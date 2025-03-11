import { Box, Text } from '@chakra-ui/react';
import { useLocalization } from '@/hooks/useLocalization';

interface WordCountIndicatorProps {
  currentWordCount: number;
  targetWordCount: number | string;
}

/**
 * A component that displays the current word count compared to the target word count
 * with color-coded status:
 * - Green: within 10% of target
 * - Yellow: 10-20% over/under target
 * - Red: more than 20% over/under target
 */
export const WordCountIndicator = ({
  currentWordCount,
  targetWordCount,
}: WordCountIndicatorProps) => {
  const { t } = useLocalization();

  // Skip rendering if no target is set
  if (!targetWordCount) return null;

  // Convert target to number in case it's a string
  const targetCount =
    typeof targetWordCount === 'string' ? parseInt(targetWordCount, 10) : targetWordCount;

  // Skip if target is not a valid number
  if (isNaN(targetCount) || targetCount <= 0) return null;

  // Calculate percentage difference
  const percentDifference = Math.abs((currentWordCount - targetCount) / targetCount) * 100;

  // Determine color based on percentage difference
  let statusColor;
  let statusMessage;

  if (percentDifference <= 10) {
    // Within 10% of target - green
    statusColor = 'green.500';
    statusMessage = t('editor.wordCount.goodProgress');
  } else if (percentDifference <= 20) {
    // Between 10-20% of target - yellow
    statusColor = 'yellow.500';
    statusMessage =
      currentWordCount < targetCount
        ? t('editor.wordCount.underTarget')
        : t('editor.wordCount.overTarget');
  } else {
    // More than 20% off target - red
    statusColor = 'red.500';
    statusMessage =
      currentWordCount < targetCount
        ? t('editor.wordCount.farUnderTarget')
        : t('editor.wordCount.farOverTarget');
  }

  return (
    <Box
      display="inline-flex"
      alignItems="center"
      px={3}
      py={1}
      borderRadius="md"
      bg={`${statusColor}20`} // 20% opacity of the status color
      border="1px solid"
      borderColor={`${statusColor}40`} // 40% opacity for border
      title={statusMessage}
      _hover={{ opacity: 0.9 }}
      transition="opacity 0.2s"
      cursor="help"
    >
      <Text fontSize="sm" fontWeight="medium" color={statusColor}>
        {currentWordCount}/{targetCount}
      </Text>
    </Box>
  );
};

// Add default export
export default WordCountIndicator;
