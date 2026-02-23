import { useThemeValues } from '@/components/ui/providers';
import { Box, Heading, Text } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface FAQItemProps {
  question: string;
  answer: ReactNode;
  accentColor?: string;
}

export const FAQItem = ({ question, answer, accentColor }: FAQItemProps) => {
  const { colors } = useThemeValues();
  const questionColor = accentColor || colors.accentColor;

  return (
    <Box>
      <Heading size="sm" mb={2} color={questionColor}>
        {question}
      </Heading>
      <Text color={colors.textColor} lineHeight="taller">
        {answer}
      </Text>
    </Box>
  );
};
