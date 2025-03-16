'use client';

import { BlogList } from '@/components/BlogList';
import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { BlogMeta } from '@/types/blog';
import { Box } from '@chakra-ui/react';

interface ClientBlogPageProps {
  initialPosts: BlogMeta[];
}

export function ClientBlogPage({ initialPosts }: ClientBlogPageProps) {
  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  return (
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="960px" mx="auto" px={4} pb={20} mt={10}>
          <Box textAlign="center" mb={12} mt={{ base: 20, md: 10 }}>
            <Header
              layout="centered"
              title={t('blog.title')}
              subtitle={t('blog.subtitle')}
              titleLink="/"
              mb={{ base: 8, md: 16 }}
            />
          </Box>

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
            <BlogList posts={initialPosts} />
          </Box>
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
}
