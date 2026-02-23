'use client';

import { BlogList } from '@/components/blog';
import { useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { BlogMeta } from '@/types/blog';

interface ClientBlogPageProps {
  initialPosts: BlogMeta[];
}

export function ClientBlogPage({ initialPosts }: ClientBlogPageProps) {
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <PageContainer title={t('blog.title')} subtitle={t('blog.subtitle')} titleLink="/">
      <Section
        accentColor={colors.accentColor}
        maxW="960px"
        mx="auto"
        px={{ base: 4, md: 10 }}
        py={{ base: 6, md: 10 }}
      >
        <BlogList posts={initialPosts} />
      </Section>
    </PageContainer>
  );
}
