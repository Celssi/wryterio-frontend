import { WordCountDisplay } from '@/components/editor/ui';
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
  return (
    <Box
      p={2}
      borderRadius="md"
      bg="rgba(0, 0, 0, 0.1)"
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
