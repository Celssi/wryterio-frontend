'use client';

import { BlogList } from '@/components/blog';
import { Button, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { BlogMeta } from '@/types/blog';
import { Box, Heading, Text } from '@chakra-ui/react';
import Link from 'next/link';

interface ClientBlogPageProps {
  initialPosts: BlogMeta[];
}

export function ClientBlogPage({ initialPosts }: ClientBlogPageProps) {
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <PageContainer
      title={t('blog.title')}
      subtitle={t('blog.subtitle')}
      titleLink="/"
      px={{ base: 0, md: 4 }}
    >
      <Section
        accentColor={colors.accentColor}
        maxW="960px"
        mx="auto"
        px={{ base: 0, md: 10 }}
        py={{ base: 6, md: 10 }}
      >
        {/* Blog list CTA */}
        <Box
          mb={10}
          p={6}
          borderRadius="xl"
          bg={colors.contentBgColor}
          borderWidth="1px"
          borderColor={colors.accentColor}
          textAlign="center"
        >
          <Heading as="h3" size="lg" color={colors.headingColor} mb={2}>
            {t('blog.listCtaTitle')}
          </Heading>
          <Text color={colors.textColor} mb={4}>
            {t('blog.listCtaSubtitle')}
          </Text>
          <Link href="/editor">
            <Button variant="primary" size="md">
              {t('blog.listCtaButton')}
            </Button>
          </Link>
        </Box>

        <BlogList posts={initialPosts} />
      </Section>
    </PageContainer>
  );
}
