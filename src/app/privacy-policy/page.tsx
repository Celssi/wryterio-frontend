'use client';

import { useColorMode } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { Box, Text } from '@chakra-ui/react';
import React from 'react';

export default function PrivacyPolicy() {
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
  const isDark = colorMode === 'dark';

  return (
    <PageContainer
      title={t('policyPages.privacy.title')}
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
            {t('policyPages.privacy.introduction.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.introduction.content')}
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
            {t('policyPages.privacy.informationWeCollect.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.informationWeCollect.content')}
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
            {t('policyPages.privacy.howWeUseInformation.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.howWeUseInformation.content')}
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
            {t('policyPages.privacy.cookies.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.cookies.content')}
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
            {t('policyPages.privacy.dataSharing.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.dataSharing.content')}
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
            {t('policyPages.privacy.dataSecurity.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.dataSecurity.content')}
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
            {t('policyPages.privacy.yourRights.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.yourRights.content')}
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
            {t('policyPages.privacy.changes.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.changes.content')}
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
            {t('policyPages.privacy.contact.heading')}
          </Box>
          <Text color={isDark ? 'gray.300' : 'gray.700'}>
            {t('policyPages.privacy.contact.content')}
          </Text>
        </Box>
      </Section>
    </PageContainer>
  );
}
