import { useThemeValues } from '@/components/ui/providers';
import { Box, Heading, Text } from '@chakra-ui/react';
import Image from 'next/image';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  /** Use compact mode for description fields with smaller typography */
  compact?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, compact = false }) => {
  const { colors } = useThemeValues();

  const tableStyles = {
    table: (props: any) => (
      <Box overflowX="auto" mb={compact ? 2 : 4} w="full">
        <Box
          as="table"
          w="full"
          minW="max-content"
          borderWidth="1px"
          borderColor={colors.borderColor}
          borderRadius="md"
          borderCollapse="collapse"
          {...props}
        />
      </Box>
    ),
    thead: (props: any) => <Box as="thead" bg={colors.contentBgColor} {...props} />,
    tbody: (props: any) => <Box as="tbody" {...props} />,
    tr: (props: any) => (
      <Box
        as="tr"
        borderBottomWidth="1px"
        borderColor={colors.borderColor}
        _last={{ borderBottom: 'none' }}
        {...props}
      />
    ),
    th: (props: any) => (
      <Box
        as="th"
        px={compact ? 2 : 4}
        py={compact ? 1 : 2}
        textAlign="left"
        fontWeight="semibold"
        color={colors.headingColor}
        borderBottomWidth="1px"
        borderColor={colors.borderColor}
        {...props}
      />
    ),
    td: (props: any) => (
      <Box
        as="td"
        px={compact ? 2 : 4}
        py={compact ? 1 : 2}
        color={colors.textColor}
        fontSize={compact ? 'sm' : 'md'}
        {...props}
      />
    ),
  };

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
        img: (props: any) => {
          const src = props.src || '';
          const alt = props.alt || '';

          if (!src) {
            return null;
          }

          const isLocal = src.startsWith('/');

          if (isLocal) {
            return (
              <Box my={2}>
                <Box
                  borderRadius="md"
                  overflow="hidden"
                  borderWidth="1px"
                  borderColor={colors.borderColor}
                >
                  <Image
                    src={src}
                    alt={alt}
                    width={800}
                    height={450}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    loading="lazy"
                  />
                </Box>
                {alt && (
                  <Text
                    mt={1}
                    fontSize="xs"
                    color={colors.textColor}
                    opacity={0.8}
                    textAlign="center"
                  >
                    {alt}
                  </Text>
                )}
              </Box>
            );
          }

          return (
            <Box
              as="img"
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              maxW="100%"
              height="auto"
              my={2}
              {...props}
            />
          );
        },
        ...tableStyles,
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
        img: (props: any) => {
          const src = props.src || '';
          const alt = props.alt || '';

          if (!src) {
            return null;
          }

          const isLocal = src.startsWith('/');

          if (isLocal) {
            return (
              <Box my={6}>
                <Box
                  borderRadius="lg"
                  overflow="hidden"
                  borderWidth="1px"
                  borderColor={colors.borderColor}
                >
                  <Image
                    src={src}
                    alt={alt}
                    width={800}
                    height={450}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    loading="lazy"
                  />
                </Box>
                {alt && (
                  <Text
                    mt={2}
                    fontSize="sm"
                    color={colors.textColor}
                    opacity={0.8}
                    textAlign="center"
                  >
                    {alt}
                  </Text>
                )}
              </Box>
            );
          }

          return (
            <Box
              as="img"
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              maxW="100%"
              height="auto"
              my={4}
              {...props}
            />
          );
        },
        ...tableStyles,
      };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>
      {content}
    </ReactMarkdown>
  );
};
