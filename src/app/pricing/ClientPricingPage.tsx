'use client';

import { Button } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { useAuth } from '@/contexts/AuthContext';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { subscriptionService, toastService } from '@/services';
import { Badge, Box, Flex, Grid, Heading, Stack, Text } from '@chakra-ui/react';
import { Check, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';

export function ClientPricingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations('pricing');

  useEffect(() => {
    let cancelled = false;

    const fetchSubscription = async () => {
      if (!user) return;

      try {
        const userSubscription = await subscriptionService.getUserSubscription(user.uid);
        if (!cancelled) setSubscription(userSubscription);
      } catch (error) {
        if (!cancelled) console.error('Error fetching subscription:', error);
      }
    };

    void fetchSubscription();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSubscribe = async () => {
    if (!user) {
      toastService.showToast(t('loginRequired'), '', 'info');
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      if (typeof window !== 'undefined') {
        window.location.href = '/api/auth/patreon';
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      if (typeof window !== 'undefined') {
        window.open('https://www.patreon.com/StoriesbyLauri', '_blank', 'noopener,noreferrer');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isSubscribed = subscription?.status === SubscriptionStatus.ACTIVE;
  // Only mark a plan as current once the status has loaded, so a premium member
  // never briefly sees "Current plan" on Free.
  const isUsingFreePlan = Boolean(user) && subscription !== null && !isSubscribed;

  return (
    <PageContainer
      title={t('page.title')}
      subtitle={t('page.subtitle')}
      titleLink="/"
      maxWidth="page"
    >
      <Grid
        templateColumns={{ base: '1fr', md: 'repeat(2, minmax(0, 1fr))' }}
        gap={{ base: 5, md: 6 }}
        maxW="page"
        mx="auto"
        mb={{ base: 10, md: 14 }}
        alignItems="stretch"
      >
        <PlanCard
          title={t('plans.free.title')}
          price="€0"
          perMonth={t('plans.perMonth')}
          description={t('plans.free.description')}
          badge={isUsingFreePlan ? t('page.yourPlan') : undefined}
          features={[t('plans.free.oneBook'), t('plans.free.threeChapters'), t('plans.allTools')]}
          action={
            user === null ? (
              <Button variant="outline" width="full" onClick={() => router.push('/register')}>
                {t('page.signUpFree')}
              </Button>
            ) : null
          }
        />

        <PlanCard
          highlighted
          title={t('plans.premium.title')}
          price="€5"
          perMonth={t('plans.perMonth')}
          description={t('plans.premium.description')}
          badge={isSubscribed ? t('page.yourPlan') : t('plans.recommended')}
          footnote={t('taxDisclaimer')}
          features={[
            t('plans.premium.unlimitedBooks'),
            t('plans.premium.unlimitedChapters'),
            t('plans.allTools'),
            t('plans.premium.extras'),
          ]}
          action={
            <Button
              variant="primary"
              width="full"
              onClick={isSubscribed ? handleManageSubscription : handleSubscribe}
              loading={isLoading}
            >
              {isSubscribed ? t('page.manageSubscription') : t('page.subscribeNow')}
            </Button>
          }
        />
      </Grid>

      {isUsingFreePlan ? (
        <Box textAlign="center" mt={-6} mb={10}>
          <Button
            variant="ghost"
            size="sm"
            color="accent"
            onClick={() => {
              window.location.href = '/api/auth/patreon';
            }}
          >
            {t('page.reconnect')}
          </Button>
        </Box>
      ) : null}

      <Box as="section" maxW="prose" mx="auto" aria-labelledby="pricing-faq-title">
        <Heading
          id="pricing-faq-title"
          as="h2"
          size="xl"
          fontFamily="manuscript"
          color="inkHeading"
          textAlign="center"
          mb={6}
        >
          {t('page.faq.title')}
        </Heading>
        <Stack gap={3}>
          {(['cancel', 'content', 'trial', 'security'] as const).map(key => (
            <Box
              key={key}
              as="details"
              bg="surface"
              borderWidth="1px"
              borderColor="line"
              borderRadius="card"
              px={5}
              py={4}
              css={{ '& summary::-webkit-details-marker': { display: 'none' } }}
            >
              <Box
                as="summary"
                cursor="pointer"
                fontWeight="semibold"
                color="inkHeading"
                listStyleType="none"
                display="flex"
                justifyContent="space-between"
                gap={4}
              >
                {t(`page.faq.${key}.question`)}
                <ChevronDown size={18} aria-hidden style={{ flexShrink: 0 }} />
              </Box>
              <Text mt={3} color="inkMuted">
                {t(`page.faq.${key}.answer`)}
              </Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </PageContainer>
  );
}

function PlanCard({
  title,
  price,
  perMonth,
  description,
  badge,
  features,
  footnote,
  action,
  highlighted = false,
}: {
  title: string;
  price: string;
  perMonth: string;
  description: string;
  badge?: string;
  features: string[];
  footnote?: string;
  action?: ReactNode;
  highlighted?: boolean;
}) {
  return (
    <Flex
      direction="column"
      bg={highlighted ? 'elevated' : 'surface'}
      borderWidth={highlighted ? '2px' : '1px'}
      borderColor={highlighted ? 'accent' : 'line'}
      borderRadius="panel"
      boxShadow={highlighted ? 'lg' : 'sm'}
      p={{ base: 4, sm: 6, md: 8 }}
      gap={5}
    >
      <Flex justify="space-between" align="center" gap={3} minH="28px">
        <Heading as="h2" size="lg" color="inkHeading">
          {title}
        </Heading>
        {badge ? (
          <Badge
            bg={highlighted ? 'accent' : 'accentSubtle'}
            color={highlighted ? 'accentFg' : 'accent'}
            borderRadius="full"
            px={3}
            py={1}
            fontSize="xs"
            fontWeight="semibold"
          >
            {badge}
          </Badge>
        ) : null}
      </Flex>
      <Box>
        <Text as="p" fontSize="5xl" fontWeight="bold" lineHeight="1" color="inkHeading">
          {price}
          <Text as="span" fontSize="md" fontWeight="normal" color="inkMuted" ml={1}>
            {perMonth}
          </Text>
        </Text>
        <Text mt={3} color="inkMuted">
          {description}
        </Text>
      </Box>
      <Stack as="ul" gap={3} listStyleType="none" m={0} p={0} flex="1">
        {features.map(feature => (
          <Flex as="li" key={feature} gap={3} align="flex-start">
            <Box
              as="span"
              mt="2px"
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              boxSize="20px"
              borderRadius="full"
              bg="accentSubtle"
              color="accent"
              flexShrink={0}
            >
              <Check size={13} strokeWidth={3} aria-hidden />
            </Box>
            <Text color="ink">{feature}</Text>
          </Flex>
        ))}
      </Stack>
      {action}
      {footnote ? (
        <Text fontSize="xs" color="inkMuted">
          {footnote}
        </Text>
      ) : null}
    </Flex>
  );
}
