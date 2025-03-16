'use client';

import { KeyFeaturesSection } from '@/components/features';
import { FutureFeature } from '@/components/features/FutureFeature';
import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { SectionHeading } from '@/components/ui/typography/SectionHeading';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Flex, SimpleGrid, Text, useBreakpointValue } from '@chakra-ui/react';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Wryterio - Our Story and Mission',
  description: 'Learn about Wryterio, a modern writing application designed for authors who want to focus on what matters most - their words. Discover our mission and future plans.',
  openGraph: {
    title: 'About Wryterio - Our Story and Mission',
    description: 'Learn about Wryterio, a modern writing application designed for authors who want to focus on what matters most - their words. Discover our mission and future plans.',
  },
  twitter: {
    title: 'About Wryterio - Our Story and Mission',
    description: 'Learn about Wryterio, a modern writing application designed for authors who want to focus on what matters most - their words. Discover our mission and future plans.',
  }
};

export default function AboutPage() {
  const futureFeatureColumns = useBreakpointValue({ base: 1, sm: 2, md: 3 });
  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  return (
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="container.lg" mx="auto" px={4} pb={20}>
          <Box textAlign="center" mb={12} mt={10}>
            <Header
              layout="centered"
              title={t('about.title')}
              subtitle={t('about.subtitle')}
              titleLink="/"
              mb={16}
            />
          </Box>

          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={10}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.accentColor}
          >
            <SectionHeading color={colors.accentColor} textAlign="center">
              {t('about.mission.title')}
            </SectionHeading>
            <Text
              fontSize="lg"
              lineHeight="tall"
              color={colors.textColor}
              textAlign="center"
              maxW="container.md"
              mx="auto"
            >
              {t('about.mission.description')}
            </Text>
          </Box>

          <KeyFeaturesSection />

          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={10}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.secondaryAccent}
          >
            <SectionHeading color={colors.secondaryAccent} textAlign="center">
              {t('about.futurePlans.title')}
            </SectionHeading>
            <Text
              fontSize="lg"
              mb={10}
              color={colors.textColor}
              textAlign="center"
              maxW="container.md"
              mx="auto"
            >
              {t('about.futurePlans.description')}
            </Text>

            <SimpleGrid
              columns={futureFeatureColumns}
              gap={6}
              mt={8}
              width="100%"
              justifyItems="center"
            >
              <FutureFeature icon="cloud">{t('about.futurePlans.features.cloud')}</FutureFeature>
              <FutureFeature icon="file">{t('about.futurePlans.features.export')}</FutureFeature>
              <FutureFeature icon="settings">
                {t('about.futurePlans.features.formatting')}
              </FutureFeature>
              <FutureFeature icon="chart">
                {t('about.futurePlans.features.statistics')}
              </FutureFeature>
              <FutureFeature icon="users">
                {t('about.futurePlans.features.collaboration')}
              </FutureFeature>
            </SimpleGrid>
          </Box>

          <Flex
            gap={{ base: 2, md: 8 }}
            justify="center"
            flexDirection={{ base: 'column', md: 'row' }}
          >
            <Link href="/editor" passHref>
              <Button variant="primary" size="lg" w="100%">
                {t('about.startWriting')}
              </Button>
            </Link>

            <Link href="/" passHref>
              <Button variant="secondary" size="lg" w="100%">
                {t('about.backToHome')}
              </Button>
            </Link>
          </Flex>
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
}
