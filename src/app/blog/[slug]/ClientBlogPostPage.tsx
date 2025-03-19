'use client';

import { BlogPostComponent } from '@/components/blog';
import { Button, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { BlogPost } from '@/types/blog';
import { Flex } from '@chakra-ui/react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ClientBlogPostPageProps {
  post: BlogPost;
}

export function ClientBlogPostPage({ post }: ClientBlogPostPageProps) {
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <PageContainer maxWidth="960px">
      <Flex mb={6}>
        <Link href="/blog" passHref>
          <Button variant="secondary">
            <ArrowLeft size={16} style={{ marginRight: '8px' }} />
            {t('blog.backToBlog')}
          </Button>
        </Link>
      </Flex>

      <Section accentColor={colors.accentColor}>
        <BlogPostComponent post={post} />
      </Section>
    </PageContainer>
  );
}
