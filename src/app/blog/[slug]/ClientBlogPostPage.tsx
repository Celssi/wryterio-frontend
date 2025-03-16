'use client';

import { BlogPostComponent } from '@/components/BlogPost';
import { BackgroundContainer, ContentContainer } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { BlogPost } from '@/types/blog';
import { Box, Flex } from '@chakra-ui/react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ClientBlogPostPageProps {
  post: BlogPost;
}

export function ClientBlogPostPage({ post }: ClientBlogPostPageProps) {
  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  return (
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="960px" mx="auto" px={4} pb={20} mt={20}>
          <Flex mb={6}>
            <Link href="/blog" passHref>
              <Button variant="secondary">
                <ArrowLeft size={16} style={{ marginRight: '8px' }} />
                {t('blog.backToBlog')}
              </Button>
            </Link>
          </Flex>

          <Box
            bg={colors.contentBgColor}
            p={{ base: 4, md: 10 }}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.accentColor}
          >
            <BlogPostComponent post={post} />
          </Box>
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
}
