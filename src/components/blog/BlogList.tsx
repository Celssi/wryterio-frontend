'use client';

import { Button, PostMeta, TagList } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { BlogMeta } from '@/types/blog';
import { Box, Flex, Grid, Heading, Text } from '@chakra-ui/react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react';

interface BlogListProps {
  posts: BlogMeta[];
  pageSize?: number;
}

function BlogCard({ post, featured = false }: { post: BlogMeta; featured?: boolean }) {
  const { t } = useLocalization();

  return (
    <Box
      as="article"
      position="relative"
      display="flex"
      flexDirection="column"
      gap={3}
      h="full"
      bg={featured ? 'elevated' : 'surface'}
      borderWidth="1px"
      borderColor="line"
      borderRadius="card"
      boxShadow="sm"
      p={{ base: 5, md: featured ? 8 : 6 }}
      transition="box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease"
      _hover={{ boxShadow: 'md', transform: 'translateY(-2px)', borderColor: 'lineStrong' }}
      _focusWithin={{ borderColor: 'accent' }}
    >
      {featured ? (
        <Text
          fontSize="xs"
          fontWeight="semibold"
          letterSpacing="wider"
          textTransform="uppercase"
          color="accent"
        >
          {t('blog.latest')}
        </Text>
      ) : null}
      <Heading
        as="h2"
        size={featured ? '2xl' : 'lg'}
        fontFamily="manuscript"
        color="inkHeading"
        lineHeight="short"
      >
        {/* Stretched link: the whole card is clickable, the heading stays the accessible name. */}
        <Link
          href={`/blog/${post.slug}`}
          style={{ textDecoration: 'none', color: 'inherit' }}
          className="stretched-link"
        >
          {post.title}
        </Link>
      </Heading>
      <PostMeta
        author={post.author}
        date={post.date}
        wordCount={post.wordCount}
        readingTime={post.readingTime}
        size="sm"
      />
      <Text color="inkMuted" lineClamp={featured ? 4 : 3} flex="1">
        {post.description}
      </Text>
      <Flex justify="space-between" align="center" gap={3} wrap="wrap">
        {post.tags?.length ? <TagList tags={post.tags.slice(0, 3)} size="sm" /> : <span />}
        <Flex align="center" gap={1} color="accent" fontWeight="semibold" fontSize="sm">
          {t('blog.readMore')}
          <ArrowRight size={16} aria-hidden />
        </Flex>
      </Flex>
    </Box>
  );
}

export const BlogList: React.FC<BlogListProps> = ({ posts, pageSize = 9 }) => {
  const { t } = useLocalization();
  const [visibleCount, setVisibleCount] = useState(pageSize);

  if (posts.length === 0) return null;

  const [featured, ...rest] = posts;
  const visible = rest.slice(0, visibleCount);
  const remaining = rest.length - visible.length;

  return (
    <Flex direction="column" gap={{ base: 5, md: 6 }}>
      <BlogCard post={featured} featured />
      <Grid
        templateColumns={{
          base: '1fr',
          md: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(3, minmax(0, 1fr))',
        }}
        gap={{ base: 5, md: 6 }}
      >
        {visible.map(post => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </Grid>
      <Flex direction="column" align="center" gap={2} mt={2} aria-live="polite">
        <Text fontSize="sm" color="inkMuted">
          {t('blog.showing', { shown: visible.length + 1, total: posts.length })}
        </Text>
        {remaining > 0 ? (
          <Button variant="outline" onClick={() => setVisibleCount(count => count + pageSize)}>
            {t('blog.loadMore', { count: Math.min(remaining, pageSize) })}
          </Button>
        ) : null}
      </Flex>
    </Flex>
  );
};
