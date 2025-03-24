'use client';

import { Button } from '@/components';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { useColorMode, useThemeValues } from '@/components/ui/providers';
import { useAuth } from '@/contexts/AuthContext';
import { SubscriptionStatus } from '@/models';
import { subscriptionService, toastService } from '@/services';
import { Box, Dialog, Flex, Heading, Text } from '@chakra-ui/react';
import { CheckIcon, CrownIcon, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { RefObject, useEffect, useState } from 'react';

export interface PricingDialogProps {
  isOpen: boolean;
  onCloseAction: () => void;
  cancelRef: RefObject<HTMLButtonElement | null>;
  limitType?: 'book' | 'chapter';
  source?: 'profile' | 'limit';
}

export const PricingDialog = ({
  isOpen,
  onCloseAction,
  cancelRef,
  limitType,
  source = 'limit',
}: PricingDialogProps) => {
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const router = useRouter();
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<{ status: SubscriptionStatus } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations('pricing');
  const isDark = colorMode === 'dark';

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

    if (isOpen) {
      fetchSubscription();
    }
  }, [user, isOpen]);

  const handleSubscribe = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      window.location.href = await subscriptionService.createCheckoutSession(user.uid);
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toastService.error(t('errors.title'), t('errors.checkoutFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      await subscriptionService.cancelSubscription(user.uid);
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      toastService.error(t('errors.title'), t('errors.cancellationFailed'));
      setIsLoading(false);
    }
  };

  // Generate title and message based on source and limit type
  let title: string;
  let message: string;

  if (source === 'profile') {
    title = t('dialog.titleProfile');
    message = t('dialog.messageProfile');
  } else {
    title = limitType === 'book' ? t('dialog.titleBooks') : t('dialog.titleChapters');
    message = limitType === 'book' ? t('dialog.messageBooks') : t('dialog.messageChapters');
  }

  const isSubscribed = subscription?.status === SubscriptionStatus.ACTIVE;

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={onCloseAction}
      maxW="600px"
      animation={{
        duration: '0.3s',
        timingFunction: 'ease-out',
      }}
    >
      <DialogHeader
        title={title}
        icon={CrownIcon}
        bg={colors.pricingHeaderBg}
        color={colors.pricingHeaderColor}
        onClose={onCloseAction}
        cancelRef={cancelRef}
        closeButtonLabel={t('dialog.close')}
      />

      <Box px={6} py={6}>
        <Dialog.Body p={0} mb={6}>
          <Flex direction="column" gap={5}>
            <Text fontWeight="medium" fontSize="md" color={colors.textColor}>
              {message}
            </Text>

            <Flex direction={{ base: 'column', md: 'row' }} gap={6} mt={4}>
              {/* Free Plan */}
              <Box
                borderWidth="1px"
                borderRadius="lg"
                p={5}
                flex="1"
                bg={colors.freePlanBg}
                boxShadow={isDark ? 'none' : 'sm'}
                position="relative"
                overflow="hidden"
              >
                <Heading as="h3" size="sm" mb={3} color={colors.freePlanHeadingColor}>
                  {t('plans.free.title')}
                </Heading>
                <Text fontSize="2xl" fontWeight="bold" mb={4}>
                  €0
                  <Text as="span" fontSize="sm" fontWeight="normal" color={colors.mutedTextColor}>
                    {t('plans.perMonth')}
                  </Text>
                </Text>
                <Box>
                  <Flex align="center" mb={3}>
                    <Box color="green.400">
                      <CheckIcon size={16} style={{ marginRight: '10px' }} />
                    </Box>
                    <Text fontSize="sm">{t('plans.free.oneBook')}</Text>
                  </Flex>
                  <Flex align="center" mb={3}>
                    <Box color="green.400">
                      <CheckIcon size={16} style={{ marginRight: '10px' }} />
                    </Box>
                    <Text fontSize="sm">{t('plans.free.threeChapters')}</Text>
                  </Flex>
                </Box>
                {/* Show Change to Free button for subscribed users in the Free plan box */}
                {isSubscribed && (
                  <DialogActionButton
                    mt={4}
                    size="sm"
                    variant="danger"
                    onClick={handleCancelSubscription}
                    loading={isLoading}
                    w="100%"
                  >
                    {t('plans.changeToFree')}
                  </DialogActionButton>
                )}
              </Box>

              {/* Premium Plan */}
              <Box
                borderWidth="2px"
                borderColor={colors.premiumPlanBorderColor}
                borderRadius="lg"
                p={5}
                flex="1"
                bg={colors.premiumPlanBg}
                boxShadow="0 4px 12px rgba(66, 153, 225, 0.15)"
                position="relative"
                overflow="hidden"
              >
                <Box
                  bg={colors.premiumPlanTagBg}
                  color="white"
                  px={2}
                  py={0.5}
                  borderRadius="md"
                  mb={2}
                  w="fit-content"
                >
                  <Text fontSize="xs" fontWeight="bold">
                    {isSubscribed ? t('plans.current') : t('plans.recommended')}
                  </Text>
                </Box>

                <Heading as="h3" size="sm" mb={3} color={colors.premiumPlanHeadingColor}>
                  {t('plans.premium.title')}
                </Heading>
                <Text fontSize="2xl" fontWeight="bold" mb={4} color={colors.premiumPlanPriceColor}>
                  €3
                  <Text
                    as="span"
                    fontSize="sm"
                    fontWeight="normal"
                    color={colors.premiumPlanDisclaimerColor}
                  >
                    {t('plans.perMonth')}
                  </Text>
                </Text>
                <Text fontSize="xs" color={colors.premiumPlanDisclaimerColor} mt={-1} mb={2}>
                  {t('taxDisclaimer')}
                </Text>
                <Box>
                  <Flex align="center" mb={3}>
                    <Box color="green.400">
                      <CheckIcon size={16} style={{ marginRight: '10px' }} />
                    </Box>
                    <Text fontSize="sm">{t('plans.premium.unlimitedBooks')}</Text>
                  </Flex>
                  <Flex align="center" mb={3}>
                    <Box color="green.400">
                      <CheckIcon size={16} style={{ marginRight: '10px' }} />
                    </Box>
                    <Text fontSize="sm">{t('plans.premium.unlimitedChapters')}</Text>
                  </Flex>
                </Box>
              </Box>
            </Flex>
          </Flex>
        </Dialog.Body>

        <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={8}>
          <Dialog.CloseTrigger
            position="absolute"
            top="12px"
            right="12px"
            zIndex="1"
            p="2"
            borderRadius="full"
            _hover={{ bg: isDark ? 'whiteAlpha.200' : 'blackAlpha.50' }}
          >
            <X size={18} color={isDark ? 'white' : '#718096'} />
          </Dialog.CloseTrigger>

          <Flex w="100%" justifyContent="space-between" gap={4}>
            <Button variant="outline" onClick={onCloseAction}>
              {t('dialog.maybeLater')}
            </Button>

            <Button onClick={handleSubscribe} disabled={isLoading}>
              {isLoading ? t('dialog.loading') : t('dialog.upgradeNow')}
            </Button>
          </Flex>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
};
