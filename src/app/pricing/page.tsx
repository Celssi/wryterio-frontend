'use client';

import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { SectionHeading } from '@/components/ui/typography/SectionHeading';
import { useAuth } from '@/contexts/AuthContext';
import { SubscriptionStatus } from '@/models';
import { subscriptionService, toastService } from '@/services';
import { Box, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { CheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing | Wryterio',
  description: 'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
  openGraph: {
    title: 'Pricing | Wryterio',
    description: 'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
  },
  twitter: {
    title: 'Pricing | Wryterio',
    description: 'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
  }
};

export default function PricingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<{ status: SubscriptionStatus } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations('pricing');
  const aboutT = useTranslations('about');
  const { colors, elementStyles } = useThemeValues();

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
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="container.lg" mx="auto" px={4} pb={20}>
          <Box textAlign="center" mb={12} mt={10}>
            <Header
              layout="centered"
              title={t('page.title')}
              subtitle={t('page.subtitle')}
              titleLink="/"
              mb={16}
            />
          </Box>

          <Flex
            direction={{ base: 'column', md: 'row' }}
            justify="center"
            align="stretch"
            gap={8}
            mb={10}
          >
            {/* Free Plan */}
            <Box
              borderWidth="1px"
              borderRadius="xl"
              overflow="hidden"
              flex="1"
              maxW={{ base: 'full', md: '400px' }}
              bg={colors.contentBgColor}
              boxShadow={elementStyles.boxShadowLg}
              borderTop="4px solid"
              borderColor="gray.500"
              position="relative"
            >
              <Box position="relative">
                {isUsingFreePlan && (
                  <Box bg="gray.500" px={4} py={1} width="100%" textAlign="center">
                    <Text fontSize="sm" fontWeight="bold" color="white">
                      {t('page.currentPlan')}
                    </Text>
                  </Box>
                )}
                <Box py={6} px={6} borderBottomWidth="1px" borderColor={colors.borderColor}>
                  <Heading as="h3" size="lg" textAlign="center" color={colors.textColor}>
                    {t('plans.free.title')}
                  </Heading>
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
                  <CheckIcon
                    color="green"
                    size={16}
                    style={{ marginRight: '8px', minWidth: '16px' }}
                  />
                  <Text color={colors.textColor}>{t('plans.free.oneBook')}</Text>
                </Box>
                <Box mb={3} display="flex" alignItems="center">
                  <CheckIcon
                    color="green"
                    size={16}
                    style={{ marginRight: '8px', minWidth: '16px' }}
                  />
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
            </Box>

            {/* Premium Plan */}
            <Box
              borderRadius="xl"
              overflow="hidden"
              flex="1"
              maxW={{ base: 'full', md: '400px' }}
              bg={colors.contentBgColor}
              boxShadow={elementStyles.boxShadowXl}
              position="relative"
              borderTop="4px solid"
              borderColor={colors.accentColor}
            >
              <Box position="relative">
                <Box bg={colors.accentColor} px={4} py={1} width="100%" textAlign="center">
                  <Text fontSize="sm" fontWeight="bold" color="white">
                    {t('plans.recommended')}
                  </Text>
                </Box>
                <Box py={6} px={6} borderBottomWidth="1px" borderColor={colors.borderColor}>
                  <Heading as="h3" size="lg" textAlign="center" color={colors.textColor}>
                    {t('plans.premium.title')}
                  </Heading>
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
                  <CheckIcon
                    color="green"
                    size={16}
                    style={{ marginRight: '8px', minWidth: '16px' }}
                  />
                  <Text color={colors.textColor}>
                    <strong>{t('plans.premium.unlimitedBooks')}</strong>
                  </Text>
                </Box>
                <Box mb={3} display="flex" alignItems="center">
                  <CheckIcon
                    color="green"
                    size={16}
                    style={{ marginRight: '8px', minWidth: '16px' }}
                  />
                  <Text color={colors.textColor}>
                    <strong>{t('plans.premium.unlimitedChapters')}</strong>
                  </Text>
                </Box>
              </Box>
              <Box p={6} pt={0}>
                {isSubscribed ? (
                  <Button
                    variant="primary"
                    width="full"
                    onClick={handleManageSubscription}
                    disabled={isLoading}
                    size="md"
                    height="48px"
                    minWidth="100px"
                    fontSize="md"
                    padding="12px 24px"
                    aria-label={isLoading ? t('dialog.loading') : t('page.manageSubscription')}
                  >
                    {isLoading ? t('dialog.loading') : t('page.manageSubscription')}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    width="full"
                    onClick={handleSubscribe}
                    disabled={isLoading}
                    size="md"
                    height="48px"
                    minWidth="100px"
                    fontSize="md"
                    padding="12px 24px"
                    aria-label={isLoading ? t('dialog.loading') : t('page.subscribeNow')}
                  >
                    {isLoading ? t('dialog.loading') : t('page.subscribeNow')}
                  </Button>
                )}
              </Box>
            </Box>
          </Flex>

          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={10}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.secondaryAccent}
          >
            <SectionHeading color={colors.secondaryAccent} textAlign="center">
              {t('page.faq.title')}
            </SectionHeading>
            <Box maxW="3xl" mx="auto" mt={8}>
              <SimpleGrid columns={{ base: 1, lg: 2 }} gap={8}>
                <Box>
                  <Heading as="h3" size="md" mb={3} color={colors.textColor}>
                    {t('page.faq.cancel.question')}
                  </Heading>
                  <Text color={colors.textColor}>{t('page.faq.cancel.answer')}</Text>
                </Box>

                <Box>
                  <Heading as="h3" size="md" mb={3} color={colors.textColor}>
                    {t('page.faq.content.question')}
                  </Heading>
                  <Text color={colors.textColor}>{t('page.faq.content.answer')}</Text>
                </Box>

                <Box>
                  <Heading as="h3" size="md" mb={3} color={colors.textColor}>
                    {t('page.faq.trial.question')}
                  </Heading>
                  <Text color={colors.textColor}>{t('page.faq.trial.answer')}</Text>
                </Box>

                <Box>
                  <Heading as="h3" size="md" mb={3} color={colors.textColor}>
                    {t('page.faq.security.question')}
                  </Heading>
                  <Text color={colors.textColor}>{t('page.faq.security.answer')}</Text>
                </Box>
              </SimpleGrid>
            </Box>
          </Box>

          <Flex justify="center" mt={8} mb={4}>
            <Link href="/" passHref style={{ display: 'block', minHeight: '48px' }}>
              <Button 
                variant="secondary" 
                size="lg"
                height="56px"
                minWidth="120px"
                padding="16px 32px"
                aria-label={aboutT('backToHome')}
              >
                {aboutT('backToHome')}
              </Button>
            </Link>
          </Flex>
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
}
