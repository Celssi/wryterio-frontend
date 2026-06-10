import type { ThemeColors } from '@/models/theme';
import { Box, Heading, Text } from '@chakra-ui/react';
import Image from 'next/image';
import React from 'react';
import type { Components } from 'react-markdown';

type MarkdownElementProps = React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode;
  src?: string;
  alt?: string;
};

function renderRemoteMarkdownImage(
  src: string,
  alt: string,
  marginY: number,
  captionMt: number,
  captionFontSize: string,
  colors: ThemeColors
) {
  return (
    <Box my={marginY}>
      <Box borderRadius="md" overflow="hidden" borderWidth="1px" borderColor={colors.borderColor}>
        <Image
          src={src}
          alt={alt}
          width={800}
          height={450}
          unoptimized
          style={{ width: '100%', height: 'auto', display: 'block' }}
          loading="lazy"
        />
      </Box>
      {alt && (
        <Text
          mt={captionMt}
          fontSize={captionFontSize}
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

export function createMarkdownComponents(colors: ThemeColors, compact: boolean): Components {
  const tableStyles = {
    table: (props: MarkdownElementProps) => (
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
    thead: (props: MarkdownElementProps) => (
      <Box as="thead" bg={colors.contentBgColor} {...props} />
    ),
    tbody: (props: MarkdownElementProps) => <Box as="tbody" {...props} />,
    tr: (props: MarkdownElementProps) => (
      <Box
        as="tr"
        borderBottomWidth="1px"
        borderColor={colors.borderColor}
        _last={{ borderBottom: 'none' }}
        {...props}
      />
    ),
    th: (props: MarkdownElementProps) => (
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
    td: (props: MarkdownElementProps) => (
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
        h1: (props: MarkdownElementProps) => (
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
        h2: (props: MarkdownElementProps) => (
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
        h3: (props: MarkdownElementProps) => (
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
        h4: (props: MarkdownElementProps) => (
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
        p: (props: MarkdownElementProps) => (
          <Text mb={1} lineHeight="base" fontSize="inherit" color={colors.textColor} {...props} />
        ),
        ul: (props: MarkdownElementProps) => (
          <Box as="ul" mb={1} pl={4} listStyleType="disc" {...props} />
        ),
        ol: (props: MarkdownElementProps) => (
          <Box as="ol" mb={1} pl={4} listStyleType="decimal" {...props} />
        ),
        li: (props: MarkdownElementProps) => (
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
        strong: (props: MarkdownElementProps) => (
          <Box as="strong" color={colors.accentColor} fontWeight="600" {...props} />
        ),
        em: (props: MarkdownElementProps) => <Box as="em" fontStyle="italic" {...props} />,
        a: (props: MarkdownElementProps) => (
          <Box
            as="a"
            color={colors.accentColor}
            textDecoration="underline"
            _hover={{ opacity: 0.8 }}
            {...props}
          />
        ),
        code: (props: MarkdownElementProps) => (
          <Box
            as="code"
            fontSize="inherit"
            bg={colors.contentBgColor}
            px={1}
            borderRadius="sm"
            {...props}
          />
        ),
        img: (props: MarkdownElementProps) => {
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

          return renderRemoteMarkdownImage(src, alt, 2, 1, 'xs', colors);
        },
        ...tableStyles,
      }
    : {
        h1: (props: MarkdownElementProps) => (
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
        h2: (props: MarkdownElementProps) => (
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
        h3: (props: MarkdownElementProps) => (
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
        h4: (props: MarkdownElementProps) => (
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
        p: (props: MarkdownElementProps) => (
          <Text mb={4} lineHeight="tall" fontSize="lg" color={colors.textColor} {...props} />
        ),
        ul: (props: MarkdownElementProps) => (
          <Box as="ul" mb={4} pl={6} listStyleType="disc" {...props} />
        ),
        ol: (props: MarkdownElementProps) => (
          <Box as="ol" mb={4} pl={6} listStyleType="decimal" {...props} />
        ),
        li: (props: MarkdownElementProps) => (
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
        strong: (props: MarkdownElementProps) => (
          <Box as="strong" color={colors.accentColor} fontWeight="600" {...props} />
        ),
        img: (props: MarkdownElementProps) => {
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

          return renderRemoteMarkdownImage(src, alt, 4, 2, 'sm', colors);
        },
        ...tableStyles,
      };

  return components as Components;
}
