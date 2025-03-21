'use client';

import { FutureFeature, KeyFeaturesSection } from '@/components/features';
import { Button, SectionHeading } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useThemeValues } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
import { Flex, SimpleGrid, Text, useBreakpointValue } from '@chakra-ui/react';
import Link from 'next/link';

export default function AboutPage() {
  const futureFeatureColumns = useBreakpointValue({ base: 1, sm: 2, md: 3 });
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <PageContainer
      title={t('about.title')}
      subtitle={t('about.subtitle')}
      titleLink="/home"
      maxWidth="960px"
    >
      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.accentColor} textAlign="center">
          {t('about.mission.title')}
        </SectionHeading>
        <Text
          fontSize="lg"
          lineHeight="tall"
          color={colors.textColor}
          textAlign="center"
          maxW="768px"
          mx="auto"
        >
          {t('about.mission.description')}
        </Text>
      </Section>

      <KeyFeaturesSection />

      <Section accentColor={colors.secondaryAccent}>
        <SectionHeading color={colors.secondaryAccent} textAlign="center">
          {t('about.futurePlans.title')}
        </SectionHeading>
        <Text
          fontSize="lg"
          mb={10}
          color={colors.textColor}
          textAlign="center"
          maxW="768px"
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
          <FutureFeature icon="chart">{t('about.futurePlans.features.statistics')}</FutureFeature>
          <FutureFeature icon="users">
            {t('about.futurePlans.features.collaboration')}
          </FutureFeature>
        </SimpleGrid>
      </Section>

      <Flex gap={{ base: 2, md: 8 }} justify="center" flexDirection={{ base: 'column', md: 'row' }}>
        <Link href="/editor" passHref>
          <Button variant="primary" size="lg" w="100%">
            {t('about.startWriting')}
          </Button>
        </Link>

        <Link href="/home" passHref>
          <Button variant="secondary" size="lg" w="100%">
            {t('about.backToHome')}
          </Button>
        </Link>
      </Flex>
    </PageContainer>
  );
}
