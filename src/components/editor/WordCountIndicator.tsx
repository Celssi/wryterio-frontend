import { WordCountDisplay } from '@/components/editor';
import { useThemeValues } from '@/components/ui';
import { Box, BoxProps } from '@chakra-ui/react';

interface WordCountIndicatorProps extends BoxProps {
  currentWordCount: number;
  targetWordCount?: string | number;
}

const WordCountIndicator = ({
  currentWordCount,
  targetWordCount,
  ...props
}: WordCountIndicatorProps) => {
  const { colors } = useThemeValues();

  return (
    <Box
      p={2}
      borderRadius="md"
      bg={colors.wordCountBg}
      backdropFilter="blur(5px)"
      boxShadow="md"
      {...props}
    >
      <WordCountDisplay
        currentWordCount={currentWordCount}
        targetWordCount={targetWordCount}
        showPercentage={true}
      />
    </Box>
  );
};

export default WordCountIndicator;
