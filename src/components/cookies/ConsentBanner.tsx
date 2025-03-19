'use client';

import { useColorMode } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Button, Container, Flex, Text } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

interface ConsentBannerProps {
  onAccept: () => void;
  onReject: () => void;
  onPolicyLinkClick: () => void;
}

/**
 * The UI component for the cookie consent banner
 */
export function ConsentBanner({ onAccept, onReject, onPolicyLinkClick }: ConsentBannerProps) {
  const { colorMode } = useColorMode();
  const { t } = useLocalization();

  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      zIndex={999}
      bg={colorMode === 'light' ? 'white' : 'gray.800'}
      borderTop="1px solid"
      borderColor={colorMode === 'light' ? 'gray.200' : 'gray.700'}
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
            <Link href="/privacy-policy" onClick={onPolicyLinkClick}>
              <Text
                as="span"
                color={colorMode === 'light' ? 'blue.600' : 'blue.300'}
                fontWeight="medium"
                textDecoration="underline"
              >
                {t('cookieConsent.privacyPolicy')}
              </Text>
            </Link>{' '}
            {t('cookieConsent.and')}{' '}
            <Link href="/cookie-policy" onClick={onPolicyLinkClick}>
              <Text
                as="span"
                color={colorMode === 'light' ? 'blue.600' : 'blue.300'}
                fontWeight="medium"
                textDecoration="underline"
              >
                {t('cookieConsent.cookiePolicy')}
              </Text>
            </Link>{' '}
            {t('cookieConsent.learnMore')}
          </Text>
          <Flex gap={3} mt={{ base: 2, md: 0 }} flexShrink={0}>
            <Button
              size="md"
              variant="outline"
              onClick={onReject}
              borderRadius="md"
              fontWeight="medium"
              borderColor={colorMode === 'light' ? 'gray.300' : 'gray.600'}
              color={colorMode === 'light' ? 'gray.700' : 'gray.300'}
              _hover={{
                bg: colorMode === 'light' ? 'gray.100' : 'gray.700',
                borderColor: colorMode === 'light' ? 'gray.400' : 'gray.500',
              }}
              transition="all 0.2s"
              px={5}
            >
              {t('cookieConsent.rejectAll')}
            </Button>
            <Button
              size="md"
              colorScheme="blue"
              onClick={onAccept}
              borderRadius="md"
              fontWeight="medium"
              boxShadow="sm"
              _hover={{
                transform: 'translateY(-1px)',
                boxShadow: 'md',
              }}
              transition="all 0.2s"
              px={5}
            >
              {t('cookieConsent.acceptAll')}
            </Button>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
} 