'use client';

import { BlogPostComponent } from '@/components/blog';
import { Button, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { BlogPost } from '@/types/blog';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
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
          <Button variant="outline">
            <ArrowLeft size={16} style={{ marginRight: '8px' }} />
            {t('blog.backToBlog')}
          </Button>
        </Link>
      </Flex>

      <Section accentColor={colors.accentColor}>
        <BlogPostComponent post={post} />

        {/* End-of-post CTA */}
        <Box
          mt={12}
          p={6}
          borderRadius="xl"
          bg={colors.contentBgColor}
          borderWidth="1px"
          borderColor={colors.accentColor}
          borderStyle="solid"
        >
          <Heading as="h3" size="lg" color={colors.headingColor} mb={2}>
            {t('blog.ctaTitle')}
          </Heading>
          <Text color={colors.textColor} mb={4}>
            {t('blog.ctaSubtitle')}
          </Text>
          <Link href="/editor">
            <Button variant="primary" size="md">
              {t('blog.ctaButton')}
            </Button>
          </Link>
        </Box>
      </Section>
    </PageContainer>
  );
}
