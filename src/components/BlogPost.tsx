// noinspection JSUnusedGlobalSymbols
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { BlogPost } from '@/types/blog';
import { Badge, Box, Container, Flex, Heading, Text } from '@chakra-ui/react';
import React from 'react';
import ReactMarkdown from 'react-markdown';

interface BlogPostProps {
  post: BlogPost;
}

export const BlogPostComponent: React.FC<BlogPostProps> = ({ post }) => {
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

  return (
    <article>
      <Container maxW="768px" px={0}>
        <Box mb={12}>
          <Heading
            as="h1"
            fontSize={{ base: '3xl', md: '4xl', lg: '5xl' }}
            mb={6}
            color={colors.headingColor}
            fontWeight="bold"
            lineHeight="1.2"
            letterSpacing="tight"
          >
            {post.title}
          </Heading>

          <Flex gap={4} mb={6} color={colors.textColor} alignItems="center">
            <Text fontSize="lg" fontWeight="medium">
              {new Date(post.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
            <Text fontSize="lg">•</Text>
            <Text fontSize="lg" fontWeight="medium">
              {post.author}
            </Text>
          </Flex>

          {post.tags && (
            <Flex gap={2} mb={8} flexWrap="wrap">
              {post.tags.map(tag => (
                <Badge
                  key={tag}
                  px={4}
                  py={1}
                  borderRadius="full"
                  bg={colors.accentColor}
                  color="white"
                  fontSize="sm"
                  fontWeight="medium"
                >
                  {tag}
                </Badge>
              ))}
            </Flex>
          )}

          <Text
            fontSize="xl"
            color={colors.textColor}
            mb={12}
            lineHeight="tall"
            fontWeight="medium"
          >
            {post.description}
          </Text>
        </Box>

        <Box
          color={colors.textColor}
          css={{
            blockquote: {
              borderLeftWidth: '4px',
              borderLeftColor: colors.accentColor,
              paddingLeft: '1.5em',
              marginLeft: 0,
              marginRight: 0,
              marginTop: '2em',
              marginBottom: '2em',
              fontStyle: 'italic',
              color: colors.textColor,
              fontSize: '1.125rem',
            },
            code: {
              color: colors.accentColor,
              backgroundColor: colors.contentBgColor,
              padding: '0.2em 0.4em',
              borderRadius: '0.2em',
              fontSize: '0.9em',
              fontFamily: 'monospace',
            },
            pre: {
              backgroundColor: colors.contentBgColor,
              padding: '1.5em',
              borderRadius: '0.75em',
              overflow: 'auto',
              marginTop: '1.5em',
              marginBottom: '1.5em',
            },
            'pre code': {
              color: 'inherit',
              padding: 0,
              background: 'none',
              fontSize: '0.9em',
            },
            a: {
              color: colors.accentColor,
              textDecoration: 'none',
              fontWeight: '500',
              '&:hover': {
                textDecoration: 'underline',
              },
            },
            img: {
              borderRadius: '0.5em',
              marginTop: '2em',
              marginBottom: '2em',
              maxWidth: '100%',
              height: 'auto',
            },
            hr: {
              marginTop: '3em',
              marginBottom: '3em',
              borderColor: colors.borderColor,
            },
            strong: {
              color: colors.accentColor,
              fontWeight: '600',
            },
            em: {
              fontStyle: 'italic',
            },
          }}
        >
          <ReactMarkdown components={components}>{post.content}</ReactMarkdown>
        </Box>
      </Container>
    </article>
  );
};
