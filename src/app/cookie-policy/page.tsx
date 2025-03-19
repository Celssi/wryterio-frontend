'use client';

import { useColorMode } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { Box, Text } from '@chakra-ui/react';
import React from 'react';

export default function CookiePolicy() {
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
  const isDark = colorMode === 'dark';

  return (
    <PageContainer
      title={t('policyPages.cookie.title')}
      subtitle={`${t('policyPages.common.lastUpdated')}: ${new Date().toLocaleDateString()}`}
      maxWidth="960px"
    >
      <Section px={8} py={6}>
        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.introduction.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.introduction.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.whatAreCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.whatAreCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.typeOfCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.typeOfCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.essentialCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.essentialCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.performanceCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.performanceCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.functionalityCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.functionalityCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.targetingCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.targetingCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.managingCookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.managingCookies.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.changes.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.changes.content')}
          </Text>
        </Box>

        <Box mb={8}>
          <Box
            as="h2"
            fontSize="xl"
            mb={3}
            fontWeight="semibold"
            color={isDark ? 'gray.100' : 'gray.700'}
          >
            {t('policyPages.cookie.contact.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.cookie.contact.content')}
          </Text>
        </Box>
      </Section>
    </PageContainer>
  );
}
