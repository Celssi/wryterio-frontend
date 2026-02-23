import { useThemeValues } from '@/components/ui/providers';
import { Box, Heading, Text } from '@chakra-ui/react';
import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
  /** Use compact mode for description fields with smaller typography */
  compact?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, compact = false }) => {
  const { colors } = useThemeValues();

  const components = compact
    ? {
        h1: (props: any) => (
          <Heading
            as="h1"
            fontSize="md"
            mt={2}
            mb={1}
            color={colors.headingColor}
            fontWeight="bold"
            {...props}
          />
        ),
        h2: (props: any) => (
          <Heading
            as="h2"
            fontSize="md"
            mt={2}
            mb={1}
            color={colors.headingColor}
            fontWeight="bold"
            {...props}
          />
        ),
        h3: (props: any) => (
          <Heading
            as="h3"
            fontSize="sm"
            mt={1}
            mb={1}
            color={colors.headingColor}
            fontWeight="bold"
            {...props}
          />
        ),
        h4: (props: any) => (
          <Heading
            as="h4"
            fontSize="sm"
            mt={1}
            mb={1}
            color={colors.headingColor}
            fontWeight="semibold"
            {...props}
          />
        ),
        p: (props: any) => (
          <Text mb={1} lineHeight="base" fontSize="inherit" color={colors.textColor} {...props} />
        ),
        ul: (props: any) => <Box as="ul" mb={1} pl={4} listStyleType="disc" {...props} />,
        ol: (props: any) => <Box as="ol" mb={1} pl={4} listStyleType="decimal" {...props} />,
        li: (props: any) => (
          <Box
            as="li"
            color={colors.textColor}
            fontSize="inherit"
            lineHeight="base"
            mb={0.5}
            pl={1}
            {...props}
          />
        ),
        strong: (props: any) => (
          <Box as="strong" color={colors.accentColor} fontWeight="600" {...props} />
        ),
        em: (props: any) => <Box as="em" fontStyle="italic" {...props} />,
        a: (props: any) => (
          <Box
            as="a"
            color={colors.accentColor}
            textDecoration="underline"
            _hover={{ opacity: 0.8 }}
            {...props}
          />
        ),
        code: (props: any) => (
          <Box
            as="code"
            fontSize="inherit"
            bg={colors.contentBgColor}
            px={1}
            borderRadius="sm"
            {...props}
          />
        ),
      }
    : {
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
