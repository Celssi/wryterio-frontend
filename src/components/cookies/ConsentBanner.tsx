'use client';

import { useThemeValues } from '@/components/ui/providers';
import { useLocalization } from '@/hooks';
import { Box, Container, Flex, Text } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

import { Button } from '../ui/buttons/Button';

interface ConsentBannerProps {
  onAcceptAction: () => void;
  onRejectAction: () => void;
  onPolicyLinkClickAction: () => void;
}

/**
 * The UI component for the cookie consent banner
 */
export function ConsentBanner({
  onAcceptAction,
  onRejectAction,
  onPolicyLinkClickAction,
}: ConsentBannerProps) {
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      zIndex={999}
      bg={colors.cookieBannerBg}
      borderTop="1px solid"
      borderColor={colors.cookieBannerBorderColor}
      boxShadow="lg"
      py={4}
    >
      <Container maxW="1200px" mx="auto" px={4}>
        <Flex
          direction={{ base: 'column', md: 'row' }}
          align={{ base: 'flex-start', md: 'center' }}
          justify="space-between"
          gap={{ base: 4, md: 6 }}
        >
          <Text fontSize={{ base: 'sm', md: 'md' }} lineHeight="tall">
            {t('cookieConsent.message')}{' '}
            <Link href="/privacy-policy" onClick={onPolicyLinkClickAction}>
              <Text
                as="span"
                color={colors.cookieBannerLinkColor}
                fontWeight="medium"
                textDecoration="underline"
              >
                {t('cookieConsent.privacyPolicy')}
              </Text>
            </Link>{' '}
            {t('cookieConsent.and')}{' '}
            <Link href="/cookie-policy" onClick={onPolicyLinkClickAction}>
              <Text
                as="span"
                color={colors.cookieBannerLinkColor}
                fontWeight="medium"
                textDecoration="underline"
              >
                {t('cookieConsent.cookiePolicy')}
              </Text>
            </Link>{' '}
            {t('cookieConsent.learnMore')}
          </Text>
          <Flex gap={3} mt={{ base: 2, md: 0 }} flexShrink={0}>
            <Button variant="outline" onClick={onRejectAction}>
              {t('cookieConsent.rejectAll')}
            </Button>
            <Button variant="primary" onClick={onAcceptAction}>
              {t('cookieConsent.acceptAll')}
            </Button>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}
