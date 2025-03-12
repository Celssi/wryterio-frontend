'use client';

import { useColorMode } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';

type ConsentStatus = 'pending' | 'accepted' | 'rejected';

export function getCookieConsentStatus(): ConsentStatus {
  if (typeof window === 'undefined') return 'pending';

  const consentValue = localStorage.getItem('cookie-consent');
  if (consentValue === 'accepted') return 'accepted';
  if (consentValue === 'rejected') return 'rejected';
  return 'pending';
}

export function setCookieConsentStatus(status: 'accepted' | 'rejected'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cookie-consent', status);
}

// Set a temporary pending state for when user is viewing policy pages
export function setViewingPolicyPage(isViewing: boolean): void {
  if (typeof window === 'undefined') return;

  if (isViewing) {
    localStorage.setItem('viewing-policy', 'true');
  } else {
    localStorage.removeItem('viewing-policy');
  }
}

// Open the cookie settings dialog by resetting status to pending
export function openCookieSettings(): void {
  if (typeof window === 'undefined') return;
  // Don't fully remove consent - just set it to pending to reshow dialog
  localStorage.setItem('cookie-consent-reopened', 'true');
  localStorage.setItem('consent-shown', 'true');
}

export interface CookieConsentRef {
  openSettings: () => void;
}

interface CookieConsentProps {
  onAccept: () => void;
  onReject: () => void;
}

const CookieConsent = forwardRef<CookieConsentRef, CookieConsentProps>((props, ref) => {
  const { onAccept, onReject } = props;
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
  const isPolicyPage = pathname === '/privacy-policy' || pathname === '/cookie-policy';
  const [navigatedFromConsent, setNavigatedFromConsent] = useState(false);

  // Callback to reopen the cookie settings dialog
  const handleOpenSettings = useCallback(() => {
    openCookieSettings();
    setVisible(true);
  }, []);

  // Expose the openSettings method to parent components
  // This allows external components to trigger the cookie settings dialog
  useImperativeHandle(ref, () => ({
    openSettings: handleOpenSettings,
  }));

  // Listen for popstate events (browser back/forward button)
  useEffect(() => {
    const handlePopState = () => {
      // When navigating back/forward, check consent status
      const status = getCookieConsentStatus();
      if (status === 'pending') {
        const isOnPolicyPage =
          window.location.pathname === '/privacy-policy' ||
          window.location.pathname === '/cookie-policy';

        if (!isOnPolicyPage) {
          // If we're not on a policy page and consent is pending, show the popup
          setVisible(true);
          localStorage.removeItem('navigated-from-consent');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    // Check if user has viewed the popup before going to policy
    if (typeof window !== 'undefined') {
      const hasNavigatedFromConsent = localStorage.getItem('navigated-from-consent') === 'true';
      setNavigatedFromConsent(hasNavigatedFromConsent);
    }
  }, []);

  useEffect(() => {
    // Check if consent already given
    const status = getCookieConsentStatus();
    const reopened = localStorage.getItem('cookie-consent-reopened') === 'true';

    // If the settings were manually reopened, show the dialog
    if (reopened) {
      setVisible(true);
      localStorage.removeItem('cookie-consent-reopened');
      return;
    }

    if (status === 'pending') {
      // Check if we've seen the consent before
      const consentShown = localStorage.getItem('consent-shown') === 'true';

      // Only hide on policy pages if not navigated from consent
      if (isPolicyPage && !navigatedFromConsent) {
        setVisible(false);
      } else if (consentShown) {
        // If we've seen the consent before, show it
        setVisible(true);
      } else {
        // If we're on the main page and haven't seen consent, show it
        setVisible(true);
      }
    } else if (status === 'accepted') {
      onAccept();
    } else if (status === 'rejected') {
      onReject();
    }

    // If navigating back from a policy page, show the consent popup again
    const prevPathname = localStorage.getItem('prev-pathname');
    if (prevPathname === '/privacy-policy' || prevPathname === '/cookie-policy') {
      if (status === 'pending') {
        setVisible(true);
      }
      localStorage.removeItem('prev-pathname');
    }
  }, [onAccept, onReject, isPolicyPage, navigatedFromConsent]);

  // Save previous pathname when navigating
  useEffect(() => {
    if (isPolicyPage) {
      localStorage.setItem('prev-pathname', pathname);
    }
  }, [pathname, isPolicyPage]);

  const handleAccept = () => {
    // First set the status in localStorage
    setCookieConsentStatus('accepted');
    // Debug log
    console.log('Cookie consent accepted, setting visible to false');
    // Then remove any navigation flags
    localStorage.removeItem('navigated-from-consent');
    localStorage.removeItem('consent-shown');
    // Call the callback
    onAccept();
    // Finally set visibility to false to close the banner
    setVisible(false);
  };

  const handleReject = () => {
    // First set the status in localStorage
    setCookieConsentStatus('rejected');
    // Debug log
    console.log('Cookie consent rejected, setting visible to false');
    // Then remove any navigation flags
    localStorage.removeItem('navigated-from-consent');
    localStorage.removeItem('consent-shown');
    // Call the callback
    onReject();
    // Finally set visibility to false to close the banner
    setVisible(false);
  };

  const handlePolicyLinkClick = () => {
    // Mark that we're viewing a policy page but consent is still pending
    if (getCookieConsentStatus() === 'pending') {
      setViewingPolicyPage(true);
      // Set flag to indicate we navigated from consent to policy
      localStorage.setItem('navigated-from-consent', 'true');
      // Save that we've seen the consent popup before going to policy
      localStorage.setItem('consent-shown', 'true');
    }
  };

  if (!visible) return null;

  const slideUp = keyframes`
    from { transform: translateY(100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  `;

  const animation = `${slideUp} 0.3s ease-out forwards`;

  return (
    <Box
      position="fixed"
      bottom="0"
      left="0"
      right="0"
      zIndex="banner"
      p={{ base: 4, md: 5 }}
      bg={colorMode === 'light' ? 'white' : 'gray.800'}
      boxShadow="xl"
      borderTop="1px"
      borderColor={colorMode === 'light' ? 'gray.200' : 'gray.700'}
      animation={animation}
    >
      <Flex
        direction={{ base: 'column', md: 'row' }}
        align={{ base: 'flex-start', md: 'center' }}
        justify="space-between"
        maxW="container.xl"
        mx="auto"
        gap={{ base: 4, md: 6 }}
        py={{ base: 1, md: 2 }}
      >
        <Text fontSize={{ base: 'sm', md: 'md' }} lineHeight="tall">
          {t('cookieConsent.message')}{' '}
          <Link href="/privacy-policy" onClick={handlePolicyLinkClick}>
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
          <Link href="/cookie-policy" onClick={handlePolicyLinkClick}>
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
            onClick={handleReject}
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
            onClick={handleAccept}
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
    </Box>
  );
});

CookieConsent.displayName = 'CookieConsent';

export default CookieConsent;
