'use client';

import { Button, SectionHeading, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useAuth } from '@/contexts/AuthContext';
import { SubscriptionStatus } from '@/models';
import { subscriptionService, toastService } from '@/services';
import { Box, Flex, Text } from '@chakra-ui/react';
import { CheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function PricingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<{ status: SubscriptionStatus } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations('pricing');
  const { colors } = useThemeValues();

  useEffect(() => {
    const fetchSubscription = async () => {
      if (user) {
        try {
          const userSubscription = await subscriptionService.getUserSubscription(user.uid);
          setSubscription(userSubscription);
        } catch (error) {
          console.error('Error fetching subscription:', error);
        }
      }
    };

    fetchSubscription();
  }, [user]);

  const handleSubscribe = async () => {
    if (!user) {
      toastService.showToast(t('auth.login'), t('loginRequired'), 'info');
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      const checkoutUrl = await subscriptionService.createCheckoutSession(user.uid);
      // Using window.location in a safe way for client components
      if (typeof window !== 'undefined') {
        window.location.href = checkoutUrl;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toastService.error(t('errors.title'), t('errors.checkoutFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const portalUrl = await subscriptionService.createPortalSession(user.uid);
      // Using window.location in a safe way for client components
      if (typeof window !== 'undefined') {
        window.location.href = portalUrl;
      }
    } catch (error) {
      console.error('Error creating portal session:', error);
      toastService.error(t('errors.title'), t('errors.portalFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const isSubscribed = subscription?.status === SubscriptionStatus.ACTIVE;
  const isUsingFreePlan = user && !isSubscribed;

  return (
    <PageContainer
      title={t('page.title')}
      subtitle={t('page.subtitle')}
      titleLink="/"
      maxWidth="960px"
    >
      <Flex
        direction={{ base: 'column', md: 'row' }}
        justify="center"
        align="stretch"
        gap={8}
        mb={10}
      >
        {/* Free Plan */}
        <Section accentColor="gray.500">
          <Box position="relative">
            {isUsingFreePlan && (
              <Box bg="gray.500" px={4} py={1} width="100%" textAlign="center">
                <Text fontSize="sm" fontWeight="bold" color="white">
                  {t('page.currentPlan')}
                </Text>
              </Box>
            )}
            <Box py={6} px={6} borderBottomWidth="1px" borderColor={colors.borderColor}>
              <SectionHeading color={colors.textColor} textAlign="center">
                {t('plans.free.title')}
              </SectionHeading>
              <Text
                fontSize="4xl"
                fontWeight="bold"
                textAlign="center"
                mt={2}
                color={colors.textColor}
              >
                €0
                <Text as="span" fontSize="md" fontWeight="normal">
                  {t('plans.perMonth')}
                </Text>
              </Text>
            </Box>
          </Box>
          <Box
            p={6}
            minHeight="120px"
            display="flex"
            flexDirection="column"
            justifyContent="center"
          >
            <Box mb={3} display="flex" alignItems="center">
              <CheckIcon color="green" size={16} style={{ marginRight: '8px', minWidth: '16px' }} />
              <Text color={colors.textColor}>{t('plans.free.oneBook')}</Text>
            </Box>
            <Box mb={3} display="flex" alignItems="center">
              <CheckIcon color="green" size={16} style={{ marginRight: '8px', minWidth: '16px' }} />
              <Text color={colors.textColor}>{t('plans.free.threeChapters')}</Text>
            </Box>
          </Box>
          <Box p={6} pt={0}>
            <Button
              variant="secondary"
              width="full"
              onClick={() => router.push('/register')}
              disabled={user !== null}
              size="md"
              height="48px"
              minWidth="100px"
              fontSize="md"
              padding="12px 24px"
              aria-label={user ? t('page.currentPlan') : t('page.signUpFree')}
            >
              {user ? t('page.currentPlan') : t('page.signUpFree')}
            </Button>
          </Box>
        </Section>

        {/* Premium Plan */}
        <Section accentColor={colors.accentColor}>
          <Box position="relative">
            <Box bg={colors.accentColor} px={4} py={1} width="100%" textAlign="center">
              <Text fontSize="sm" fontWeight="bold" color="white">
                {t('plans.recommended')}
              </Text>
            </Box>
            <Box py={6} px={6} borderBottomWidth="1px" borderColor={colors.borderColor}>
              <SectionHeading color={colors.textColor} textAlign="center">
                {t('plans.premium.title')}
              </SectionHeading>
              <Text
                fontSize="4xl"
                fontWeight="bold"
                textAlign="center"
                mt={2}
                color={colors.textColor}
              >
                €3
                <Text as="span" fontSize="md" fontWeight="normal">
                  {t('plans.perMonth')}
                </Text>
              </Text>
              <Text fontSize="xs" color={colors.textColor} opacity={0.7} mt={-1} mb={2}>
                {t('taxDisclaimer')}
              </Text>
            </Box>
          </Box>
          <Box
            p={6}
            minHeight="120px"
            display="flex"
            flexDirection="column"
            justifyContent="center"
          >
            <Box mb={3} display="flex" alignItems="center">
              <CheckIcon color="green" size={16} style={{ marginRight: '8px', minWidth: '16px' }} />
              <Text color={colors.textColor}>
                <strong>{t('plans.premium.unlimitedBooks')}</strong>
              </Text>
            </Box>
            <Box mb={3} display="flex" alignItems="center">
              <CheckIcon color="green" size={16} style={{ marginRight: '8px', minWidth: '16px' }} />
              <Text color={colors.textColor}>
                <strong>{t('plans.premium.unlimitedChapters')}</strong>
              </Text>
            </Box>
          </Box>
          <Box p={6} pt={0}>
            <Button
              variant="primary"
              width="full"
              onClick={isSubscribed ? handleManageSubscription : handleSubscribe}
              loading={isLoading}
              size="md"
              height="48px"
              minWidth="100px"
              fontSize="md"
              padding="12px 24px"
              aria-label={isSubscribed ? t('page.manageSubscription') : t('page.subscribeNow')}
            >
              {isSubscribed ? t('page.manageSubscription') : t('page.subscribeNow')}
            </Button>
          </Box>
        </Section>
      </Flex>
    </PageContainer>
  );
}
