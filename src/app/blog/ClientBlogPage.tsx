'use client';

import { BlogList } from '@/components/blog';
import { Button } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { BlogMeta } from '@/types/blog';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import Link from 'next/link';

interface ClientBlogPageProps {
  initialPosts: BlogMeta[];
}

export function ClientBlogPage({ initialPosts }: ClientBlogPageProps) {
  const { t } = useLocalization();

  return (
    <PageContainer
      title={t('blog.title')}
      subtitle={t('blog.subtitle')}
      titleLink="/"
      maxWidth="wide"
      px={{ base: 0, md: 4 }}
    >
      <Box maxW="wide" mx="auto" w="full" px={{ base: 4, md: 0 }}>
        <BlogList posts={initialPosts} />

        <Flex
          as="aside"
          mt={{ base: 10, md: 14 }}
          p={{ base: 6, md: 8 }}
          borderRadius="panel"
          bg="accentSubtle"
          direction={{ base: 'column', md: 'row' }}
          align={{ base: 'flex-start', md: 'center' }}
          justify="space-between"
          gap={4}
        >
          <Box>
            <Heading as="h2" size="lg" color="inkHeading" mb={1}>
              {t('blog.listCtaTitle')}
            </Heading>
            <Text color="ink">{t('blog.listCtaSubtitle')}</Text>
          </Box>
          <Button asChild variant="primary" size="md" flexShrink={0}>
            <Link href="/editor">{t('blog.listCtaButton')}</Link>
          </Button>
        </Flex>
      </Box>
    </PageContainer>
  );
}
