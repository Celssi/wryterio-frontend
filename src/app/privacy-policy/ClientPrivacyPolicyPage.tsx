'use client';

import { useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { Box, Text } from '@chakra-ui/react';
import React from 'react';

export function ClientPrivacyPolicyPage() {
  const { colors } = useThemeValues();
  const { t, currentLocale } = useLocalization();
  const lastUpdated = new Date().toLocaleDateString(currentLocale, { timeZone: 'UTC' });

  return (
    <PageContainer
      title={t('policyPages.privacy.title')}
      subtitle={`${t('policyPages.common.lastUpdated')}: ${lastUpdated}`}
      maxWidth="960px"
    >
      <Section px={8} py={6}>
        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.introduction.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.privacy.introduction.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.dataCollection.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.privacy.dataCollection.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.dataUsage.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.privacy.dataUsage.content')}</Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.dataSharing.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.privacy.dataSharing.content')}</Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.dataSecurity.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.privacy.dataSecurity.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.userRights.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.privacy.userRights.content')}</Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.cookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.privacy.cookies.content')}</Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.changes.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.privacy.changes.content')}</Text>
        </Box>

        <Box>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.privacy.contact.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.privacy.contact.content')}</Text>
        </Box>
      </Section>
    </PageContainer>
  );
}
