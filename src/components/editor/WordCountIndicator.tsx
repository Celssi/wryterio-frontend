import { useColorMode } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { textService } from '@/services';
import { Box, Flex, Text } from '@chakra-ui/react';

interface WordCountIndicatorProps {
  currentWordCount: number;
  targetWordCount: number | string;
  includesSubchapters?: boolean;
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
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Skip rendering if no target is set
  if (!targetWordCount) return null;

  // Convert target to number in case it's a string
  const targetCount =
    typeof targetWordCount === 'string' ? parseInt(targetWordCount, 10) : targetWordCount;

  // Skip if target is not a valid number
  if (isNaN(targetCount) || targetCount <= 0) return null;

  // Get status color using the TextService
  const statusColor = textService.getWordCountStatusColor(currentWordCount, targetWordCount);

  // Get status message using the TextService
  const statusMessage = textService.getWordCountStatusMessage(
    currentWordCount,
    targetWordCount,
    t as any // Using the type that textService expects
  );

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
      <Flex direction="column" alignItems="center">
        <Text fontSize="sm" fontWeight="medium" color={statusColor}>
          {currentWordCount}/{targetCount}
        </Text>
      </Flex>
    </Box>
  );
};

// Add default export
export default WordCountIndicator;
