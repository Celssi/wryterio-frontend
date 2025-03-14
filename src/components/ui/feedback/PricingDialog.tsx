'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { SubscriptionStatus } from '@/models';
import { subscriptionService } from '@/services';
import { Box, Button, Dialog, Flex, Heading, Portal, Text } from '@chakra-ui/react';
import { CheckIcon, CrownIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useState, RefObject } from 'react';

export interface PricingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cancelRef: RefObject<HTMLButtonElement>;
  limitType?: 'book' | 'chapter';
}

export const PricingDialog = ({ isOpen, onClose, cancelRef, limitType }: PricingDialogProps) => {
  const { elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const router = useRouter();
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<{ status: SubscriptionStatus } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations('pricing');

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
      alert(t('errors.checkoutFailed'));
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
      alert(t('errors.cancellationFailed'));
      setIsLoading(false);
    }
  };

  // Generate title based on limit type
  const title = limitType === 'book' ? t('dialog.titleBooks') : t('dialog.titleChapters');

  const message = limitType === 'book' ? t('dialog.messageBooks') : t('dialog.messageChapters');
  
  const isSubscribed = subscription?.status === SubscriptionStatus.ACTIVE;

  return (
    <Dialog.Root open={isOpen} onOpenChange={e => e?.open === false && onClose()}>
      <Portal>
        <Dialog.Backdrop
          bg="blackAlpha.700"
          backdropFilter="blur(4px)"
          transition="all 0.2s ease-in-out"
        />
        <Dialog.Positioner>
          <Box pt="10vh">
            <Dialog.Content
              bg={colorMode === 'dark' ? 'gray.900' : 'white'}
              borderColor={colorMode === 'dark' ? 'blue.800' : 'blue.100'}
              borderWidth="1px"
              borderRadius="xl"
              boxShadow={elementStyles.boxShadowXl}
              p={0}
              maxW="600px"
              overflow="hidden"
              animation="dialogIn 0.2s ease-out"
              style={{
                animationName: 'dialogIn',
                animationDuration: '0.3s',
                animationTimingFunction: 'ease-out',
              }}
            >
              <Box
                bg={colorMode === 'dark' ? 'blue.900' : 'blue.50'}
                p={5}
                borderBottomWidth="1px"
                borderBottomColor={colorMode === 'dark' ? 'blue.800' : 'blue.100'}
              >
                <Flex align="center" gap={4}>
                  <Box
                    bg="blue.500"
                    p={2.5}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    boxShadow="0 0 10px rgba(66, 153, 225, 0.5)"
                  >
                    <CrownIcon size={20} color="white" />
                  </Box>
                  <Dialog.Title
                    fontWeight="bold"
                    fontSize="xl"
                    color={colorMode === 'dark' ? 'white' : 'blue.700'}
                  >
                    {title}
                  </Dialog.Title>
                </Flex>
              </Box>

              <Box px={6} py={6}>
                <Dialog.Body p={0} mb={6}>
                  <Flex flexDirection="column" gap={5}>
                    <Text
                      fontWeight="medium"
                      fontSize="md"
                      color={colorMode === 'dark' ? 'gray.200' : 'gray.700'}
                    >
                      {message}
                    </Text>

                    <Flex direction={{ base: 'column', md: 'row' }} gap={6} mt={4}>
                      {/* Free Plan */}
                      <Box
                        borderWidth="1px"
                        borderRadius="lg"
                        p={5}
                        flex="1"
                        bg={colorMode === 'dark' ? 'gray.800' : 'white'}
                        boxShadow={colorMode === 'dark' ? 'none' : 'sm'}
                        position="relative"
                        overflow="hidden"
                      >
                        <Heading
                          as="h3"
                          size="sm"
                          mb={3}
                          color={colorMode === 'dark' ? 'gray.100' : 'gray.700'}
                        >
                          {t('plans.free.title')}
                        </Heading>
                        <Text fontSize="2xl" fontWeight="bold" mb={4}>
                          €0
                          <Text
                            as="span"
                            fontSize="sm"
                            fontWeight="normal"
                            color={colorMode === 'dark' ? 'gray.400' : 'gray.500'}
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
                          <Flex align="center" mb={3}>
                            <Box color="red.400">
                              <XIcon size={16} style={{ marginRight: '10px' }} />
                            </Box>
                            <Text
                              fontSize="sm"
                              color={colorMode === 'dark' ? 'gray.400' : 'gray.500'}
                            >
                              {t('plans.premium.unlimitedBooks')}
                            </Text>
                          </Flex>
                          <Flex align="center">
                            <Box color="red.400">
                              <XIcon size={16} style={{ marginRight: '10px' }} />
                            </Box>
                            <Text
                              fontSize="sm"
                              color={colorMode === 'dark' ? 'gray.400' : 'gray.500'}
                            >
                              {t('plans.premium.unlimitedChapters')}
                            </Text>
                          </Flex>
                        </Box>
                        {/* Show Change to Free button for subscribed users in the Free plan box */}
                        {isSubscribed && (
                          <Button
                            mt={4}
                            size="sm"
                            colorScheme="red"
                            variant="outline"
                            onClick={handleCancelSubscription}
                            loading={isLoading}
                            w="100%"
                          >
                            {t('plans.changeToFree')}
                          </Button>
                        )}
                      </Box>

                      {/* Premium Plan */}
                      <Box
                        borderWidth="2px"
                        borderColor="blue.500"
                        borderRadius="lg"
                        p={5}
                        flex="1"
                        bg={colorMode === 'dark' ? 'blue.900' : 'blue.50'}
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

                        <Heading
                          as="h3"
                          size="sm"
                          mb={3}
                          color={colorMode === 'dark' ? 'blue.100' : 'blue.700'}
                        >
                          {t('plans.premium.title')}
                        </Heading>
                        <Text
                          fontSize="2xl"
                          fontWeight="bold"
                          mb={4}
                          color={colorMode === 'dark' ? 'white' : 'blue.700'}
                        >
                          €3
                          <Text
                            as="span"
                            fontSize="sm"
                            fontWeight="normal"
                            color={colorMode === 'dark' ? 'blue.200' : 'blue.600'}
                          >
                            {t('plans.perMonth')}
                          </Text>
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
                          <Flex align="center" mb={3}>
                            <Box color="green.400">
                              <CheckIcon size={16} style={{ marginRight: '10px' }} />
                            </Box>
                            <Text fontSize="sm">{t('plans.premium.advancedTools')}</Text>
                          </Flex>
                          <Flex align="center">
                            <Box color="green.400">
                              <CheckIcon size={16} style={{ marginRight: '10px' }} />
                            </Box>
                            <Text fontSize="sm">{t('plans.premium.earlyAccess')}</Text>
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
                      color={colorMode === 'dark' ? 'gray.300' : 'gray.600'}
                      minW="auto"
                      h="auto"
                      p={1}
                      _hover={{
                        bg: 'transparent',
                        color: colorMode === 'dark' ? 'white' : 'black',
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
                      borderColor={colorMode === 'dark' ? 'gray.600' : 'gray.300'}
                      color={colorMode === 'dark' ? 'gray.300' : 'gray.600'}
                      _hover={{
                        bg: colorMode === 'dark' ? 'whiteAlpha.100' : 'gray.50',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(160, 174, 192, 0.2)',
                        borderColor: colorMode === 'dark' ? 'gray.500' : 'gray.400',
                      }}
                      _active={{
                        bg: colorMode === 'dark' ? 'whiteAlpha.200' : 'gray.100',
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
            </Dialog.Content>
          </Box>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
