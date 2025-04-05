import { useThemeValues } from '@/components/ui/providers';
import { Box, Heading, Text } from '@chakra-ui/react';
import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const { colors } = useThemeValues();

  const components = {
    h1: (props: any) => (
      <Heading
        as="h1"
        fontSize="3xl"
        mt={8}
        mb={4}
        color={colors.headingColor}
        fontWeight="bold"
        {...props}
      />
    ),
    h2: (props: any) => (
      <Heading
        as="h2"
        fontSize="2xl"
        mt={8}
        mb={4}
        color={colors.headingColor}
        fontWeight="bold"
        {...props}
      />
    ),
    h3: (props: any) => (
      <Heading
        as="h3"
        fontSize="xl"
        mt={6}
        mb={3}
        color={colors.headingColor}
        fontWeight="bold"
        {...props}
      />
    ),
    h4: (props: any) => (
      <Heading
        as="h4"
        fontSize="lg"
        mt={4}
        mb={2}
        color={colors.headingColor}
        fontWeight="bold"
        {...props}
      />
    ),
    p: (props: any) => (
      <Text mb={4} lineHeight="tall" fontSize="lg" color={colors.textColor} {...props} />
    ),
    ul: (props: any) => <Box as="ul" mb={4} pl={6} listStyleType="disc" {...props} />,
    ol: (props: any) => <Box as="ol" mb={4} pl={6} listStyleType="decimal" {...props} />,
    li: (props: any) => (
      <Box
        as="li"
        color={colors.textColor}
        fontSize="lg"
        lineHeight="tall"
        mb={3}
        pl={2}
        {...props}
      />
    ),
    strong: (props: any) => (
      <Box as="strong" color={colors.accentColor} fontWeight="600" {...props} />
    ),
  };

  return <ReactMarkdown components={components}>{content}</ReactMarkdown>;
};
