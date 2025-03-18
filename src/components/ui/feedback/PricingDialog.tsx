'use client';

import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { useColorMode } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { SubscriptionStatus } from '@/models';
import { subscriptionService, toastService } from '@/services';
import { Box, Button, Dialog, Flex, Heading, Text } from '@chakra-ui/react';
import { CheckIcon, CrownIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { RefObject, useEffect, useState } from 'react';

export interface PricingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cancelRef: RefObject<HTMLButtonElement | null>;
  limitType?: 'book' | 'chapter';
  source?: 'profile' | 'limit';
}

export const PricingDialog = ({
  isOpen,
  onClose,
  cancelRef,
  limitType,
  source = 'limit',
}: PricingDialogProps) => {
  const { colorMode } = useColorMode();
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

  const headerBg = isDark ? 'blue.900' : 'blue.50';
  const headerColor = isDark ? 'white' : 'blue.700';

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={onClose}
      maxW="600px"
      animation={{
        duration: '0.3s',
        timingFunction: 'ease-out',
      }}
    >
      <DialogHeader
        title={title}
        icon={CrownIcon}
        bg={headerBg}
        color={headerColor}
        onClose={onClose}
        cancelRef={cancelRef}
        closeButtonLabel={t('dialog.close')}
      />

      <Box px={6} py={6}>
        <Dialog.Body p={0} mb={6}>
          <Flex flexDirection="column" gap={5}>
            <Text fontWeight="medium" fontSize="md" color={isDark ? 'gray.200' : 'gray.700'}>
              {message}
            </Text>

            <Flex direction={{ base: 'column', md: 'row' }} gap={6} mt={4}>
              {/* Free Plan */}
              <Box
                borderWidth="1px"
                borderRadius="lg"
                p={5}
                flex="1"
                bg={isDark ? 'gray.800' : 'white'}
                boxShadow={isDark ? 'none' : 'sm'}
                position="relative"
                overflow="hidden"
              >
                <Heading as="h3" size="sm" mb={3} color={isDark ? 'gray.100' : 'gray.700'}>
                  {t('plans.free.title')}
                </Heading>
                <Text fontSize="2xl" fontWeight="bold" mb={4}>
                  €0
                  <Text
                    as="span"
                    fontSize="sm"
                    fontWeight="normal"
                    color={isDark ? 'gray.400' : 'gray.500'}
                  >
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
                borderColor="blue.500"
                borderRadius="lg"
                p={5}
                flex="1"
                bg={isDark ? 'blue.900' : 'blue.50'}
                boxShadow="0 4px 12px rgba(66, 153, 225, 0.15)"
                position="relative"
                overflow="hidden"
              >
                <Box
                  bg="blue.500"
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

                <Heading as="h3" size="sm" mb={3} color={isDark ? 'blue.100' : 'blue.700'}>
                  {t('plans.premium.title')}
                </Heading>
                <Text fontSize="2xl" fontWeight="bold" mb={4} color={isDark ? 'white' : 'blue.700'}>
                  €3
                  <Text
                    as="span"
                    fontSize="sm"
                    fontWeight="normal"
                    color={isDark ? 'blue.200' : 'blue.600'}
                  >
                    {t('plans.perMonth')}
                  </Text>
                </Text>
                <Text fontSize="xs" color={isDark ? 'blue.200' : 'blue.600'} mt={-1} mb={2}>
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
          <Dialog.CloseTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              ref={cancelRef}
              color={isDark ? 'gray.300' : 'gray.600'}
              minW="auto"
              h="auto"
              p={1}
              _hover={{
                bg: 'transparent',
                color: isDark ? 'white' : 'black',
                opacity: 0.8,
              }}
              position="absolute"
              top="18px"
              right="16px"
            >
              <Box as="span" fontSize="3xl" fontWeight="normal">
                ×
              </Box>
            </Button>
          </Dialog.CloseTrigger>

          <Flex w="100%" justifyContent="space-between" gap={4}>
            <Button
              variant="outline"
              onClick={onClose}
              size="lg"
              borderRadius="md"
              fontWeight="medium"
              borderColor={isDark ? 'gray.600' : 'gray.300'}
              color={isDark ? 'gray.300' : 'gray.600'}
              _hover={{
                bg: isDark ? 'whiteAlpha.100' : 'gray.50',
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(160, 174, 192, 0.2)',
                borderColor: isDark ? 'gray.500' : 'gray.400',
              }}
              _active={{
                bg: isDark ? 'whiteAlpha.200' : 'gray.100',
                transform: 'translateY(0)',
              }}
              transition="all 0.2s ease-in-out"
              px={8}
            >
              {t('dialog.maybeLater')}
            </Button>

            <Button
              colorScheme="blue"
              onClick={handleSubscribe}
              disabled={isLoading}
              size="lg"
              borderRadius="md"
              fontWeight="bold"
              bgGradient="linear(to-r, blue.400, blue.500)"
              _hover={{
                bgGradient: 'linear(to-r, blue.500, blue.600)',
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(66, 153, 225, 0.4)',
              }}
              _active={{
                bgGradient: 'linear(to-r, blue.600, blue.700)',
                transform: 'translateY(0)',
              }}
              transition="all 0.2s ease-in-out"
              px={8}
            >
              {isLoading ? t('dialog.loading') : t('dialog.upgradeNow')}
            </Button>
          </Flex>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
};
