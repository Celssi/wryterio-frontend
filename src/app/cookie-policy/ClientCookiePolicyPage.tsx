'use client';

import { Button, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { dispatchOpenCookieSettings } from '@/utils/cookieUtils';
import { Box, Text } from '@chakra-ui/react';
import React from 'react';

export function ClientCookiePolicyPage() {
  const { colors } = useThemeValues();
  const { t, currentLocale } = useLocalization();
  const lastUpdated = new Date().toLocaleDateString(currentLocale, { timeZone: 'UTC' });

  return (
    <PageContainer
      title={t('policyPages.cookie.title')}
      subtitle={`${t('policyPages.common.lastUpdated')}: ${lastUpdated}`}
      maxWidth="960px"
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
