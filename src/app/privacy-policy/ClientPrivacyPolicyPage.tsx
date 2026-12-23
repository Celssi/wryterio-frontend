'use client';

import { useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { Box, Text } from '@chakra-ui/react';
import React from 'react';

const POLICY_RENDERED_AT = Date.now();
const POLICY_DATE_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function formatPolicyDate(locale: string): string {
  let formatter = POLICY_DATE_FORMATTERS.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { timeZone: 'UTC' });
    POLICY_DATE_FORMATTERS.set(locale, formatter);
  }
  return formatter.format(POLICY_RENDERED_AT);
}

export function ClientPrivacyPolicyPage() {
  const { colors } = useThemeValues();
  const { t, currentLocale } = useLocalization();
  const lastUpdated = formatPolicyDate(currentLocale);

  return (
    <PageContainer
      title={t('policyPages.privacy.title')}
      subtitle={`${t('policyPages.common.lastUpdated')}: ${lastUpdated}`}
      maxWidth="page"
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
