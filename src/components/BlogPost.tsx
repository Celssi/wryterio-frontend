// noinspection JSUnusedGlobalSymbols
import { PostMeta } from '@/components/ui/elements/PostMeta';
import { TagList } from '@/components/ui/elements/TagList';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { BlogPost } from '@/types/blog';
import { Box, Container, Heading, Text } from '@chakra-ui/react';
import React from 'react';

interface BlogPostProps {
  post: BlogPost;
}

export const BlogPostComponent: React.FC<BlogPostProps> = ({ post }) => {
  const { colors } = useThemeValues();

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

          <PostMeta author={post.author} date={post.date} mb={6} size="lg" />

          {post.tags && <TagList tags={post.tags} mb={8} size="lg" />}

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

        <MarkdownRenderer content={post.content} />
      </Container>
    </article>
  );
};
