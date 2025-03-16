import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { BlogMeta } from '@/types/blog';
import { Badge, Box, Flex, Heading, Text } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

interface BlogListProps {
  posts: BlogMeta[];
}

export const BlogList: React.FC<BlogListProps> = ({ posts }) => {
  const { colors, elementStyles } = useThemeValues();

  return (
    <Flex direction="column" gap={8}>
      {posts.map(post => (
        <Box
          key={post.slug}
          p={{ base: 4, md: 6 }}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={colors.borderColor}
          transition="all 0.2s"
          _hover={{
            transform: 'translateY(-2px)',
            boxShadow: elementStyles.boxShadowLg,
            borderColor: colors.accentColor,
          }}
        >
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

            <Flex gap={4} mb={3} color={colors.textColor}>
              <Text fontSize="sm">
                {new Date(post.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
              <Text>•</Text>
              <Text fontSize="sm">{post.author}</Text>
            </Flex>

            <Text color={colors.textColor} mb={4}>
              {post.description}
            </Text>

            {post.tags && (
              <Flex gap={2} flexWrap="wrap">
                {post.tags.map(tag => (
                  <Badge
                    key={tag}
                    px={2}
                    py={1}
                    borderRadius="full"
                    bg={colors.accentColor}
                    color="white"
                    fontSize="xs"
                  >
                    {tag}
                  </Badge>
                ))}
              </Flex>
            )}
          </Link>
        </Box>
      ))}
    </Flex>
  );
};
