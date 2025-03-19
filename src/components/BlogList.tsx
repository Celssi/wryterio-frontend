import { Card } from '@/components/ui/cards/Card';
import { PostMeta } from '@/components/ui/elements/PostMeta';
import { TagList } from '@/components/ui/elements/TagList';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { BlogMeta } from '@/types/blog';
import { Flex, Heading, Text } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

interface BlogListProps {
  posts: BlogMeta[];
}

export const BlogList: React.FC<BlogListProps> = ({ posts }) => {
  const { colors } = useThemeValues();

  return (
    <Flex direction="column" gap={8}>
      {posts.map(post => (
        <Card key={post.slug} p={{ base: 4, md: 6 }} variant="hover-effect">
          <Link href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
            <Heading
              as="h2"
              size="lg"
              mb={3}
              color={colors.headingColor}
              _hover={{ color: colors.accentColor }}
            >
              {post.title}
            </Heading>

            <PostMeta author={post.author} date={post.date} mb={3} size="sm" />

            <Text color={colors.textColor} mb={4}>
              {post.description}
            </Text>

            {post.tags && <TagList tags={post.tags} size="sm" />}
          </Link>
        </Card>
      ))}
    </Flex>
  );
};
