'use client';

import { Button, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { dispatchOpenCookieSettings } from '@/utils/cookieUtils';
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

export function ClientCookiePolicyPage() {
  const { colors } = useThemeValues();
  const { t, currentLocale } = useLocalization();
  const lastUpdated = formatPolicyDate(currentLocale);

  return (
    <PageContainer
      title={t('policyPages.cookie.title')}
      subtitle={`${t('policyPages.common.lastUpdated')}: ${lastUpdated}`}
      maxWidth="page"
    >
      <Section px={8} py={6}>
        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.introduction.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.cookie.introduction.content')}</Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.whatAreCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.whatAreCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.typeOfCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.typeOfCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.essentialCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.essentialCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.performanceCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.performanceCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.functionalityCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.functionalityCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.targetingCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.targetingCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.managingCookies.heading')}
          </Box>
          <Text color={colors.policyTextColor}>
            {t('policyPages.cookie.managingCookies.content')}
          </Text>
          <Button variant="secondary" size="sm" mt={4} onClick={() => dispatchOpenCookieSettings()}>
            {t('nav.cookieSettings')}
          </Button>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.changes.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.cookie.changes.content')}</Text>
        </Box>

        <Box mb={8}>
          <Box as="h2" fontSize="xl" mb={3} fontWeight="semibold" color={colors.policyHeadingColor}>
            {t('policyPages.cookie.contact.heading')}
          </Box>
          <Text color={colors.policyTextColor}>{t('policyPages.cookie.contact.content')}</Text>
        </Box>
      </Section>
    </PageContainer>
  );
}
