'use client';

import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { dialogService, subscriptionService } from '@/services';
import {
  Box,
  Container,
  Dialog,
  Field,
  Flex,
  Heading,
  Input,
  Portal,
  Text,
  VStack,
} from '@chakra-ui/react';
import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { FormEvent, useEffect, useState } from 'react';

export default function ProfilePage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [isLoadingSubscription, setIsLoadingSubscription] = useState(false);
  const { user, updatePassword, logout, deleteAccount, error, clearError, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldContinueDelete = searchParams.get('continue_delete') === 'true';
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const isDark = colorMode === 'dark';
  const t = useTranslations('auth.profile');
  const tRegister = useTranslations('auth.register');
  const toast = useToast();
  const isGoogleUser = user?.providerData[0]?.providerId === 'google.com';

  // Open delete dialog when redirected from login with continue_delete parameter
  useEffect(() => {
    if (shouldContinueDelete && user) {
      setIsDeleteDialogOpen(true);

      // Show toast to inform user they can now delete their account
      toast.success('Re-authentication successful', 'You can now delete your account');

      // Use replace to remove the continue_delete parameter from URL
      router.replace('/profile');
    }
  }, [shouldContinueDelete, user, toast, router]);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Show error message if there's an authentication error
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      setErrorMessage(error);
      clearError();
    }
  }, [error, clearError]);

  // Reset form and success state when errors clear
  useEffect(() => {
    if (!errorMessage && success) {
      // Reset form after successful update
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Reset success state after toast
      const timer = setTimeout(() => {
        setSuccess(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [errorMessage, success]);

  // Show success toast when password is updated
  useEffect(() => {
    if (success) {
      toast.success(t('successMessage'), '');
    }
  }, [success, toast, t]);

  // Fetch subscription status
  useEffect(() => {
    const fetchSubscription = async () => {
      if (user) {
        try {
          setIsLoadingSubscription(true);
          const userSubscription = await subscriptionService.getUserSubscription(user.uid);
          setSubscription(userSubscription);
        } catch (error) {
          console.error('Error fetching subscription:', error);
          toast.error('Error', 'Failed to load subscription information');
        } finally {
          setIsLoadingSubscription(false);
        }
      }
    };

    fetchSubscription();
  }, [user, toast]);

  // Handle subscription management
  const handleManageSubscription = async () => {
    if (!user) return;

    try {
      setIsLoadingSubscription(true);
      window.location.href = await subscriptionService.createPortalSession(user.uid);
    } catch (error) {
      console.error('Error creating portal session:', error);
      toast.error('Error', 'Failed to open subscription management');
    } finally {
      setIsLoadingSubscription(false);
    }
  };

  // Handle subscription upgrade
  const handleUpgradeSubscription = async () => {
    if (!user) return;

    try {
      setIsLoadingSubscription(true);
      window.location.href = await subscriptionService.createCheckoutSession(user.uid);
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toast.error('Error', 'Failed to create checkout session');
    } finally {
      setIsLoadingSubscription(false);
    }
  };

  // Format subscription end date
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  // Get subscription status text
  const getSubscriptionStatusText = (subscription?: UserSubscription | null) => {
    if (!subscription) return t('subscription.freePlan');

    // Check if subscription is cancelled but still active until period end
    if (subscription.status === SubscriptionStatus.ACTIVE && subscription.cancelAtPeriodEnd) {
      try {
        return t('subscription.cancelingAtPeriodEnd');
      } catch {
        // Fallback if translation is missing
        return `${t('subscription.active')} (${t('subscription.canceled')})`;
      }
    }

    switch (subscription.status) {
      case SubscriptionStatus.ACTIVE:
        return t('subscription.active');
      case SubscriptionStatus.CANCELED:
        return t('subscription.canceled');
      case SubscriptionStatus.PAST_DUE:
        return t('subscription.pastDue');
      case SubscriptionStatus.UNPAID:
        return t('subscription.unpaid');
      case SubscriptionStatus.FREE:
      default:
        return t('subscription.freePlan');
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();

    // Check if user is authenticated with Google
    if (user?.providerData[0]?.providerId === 'google.com') {
      setErrorMessage(t('errors.googleAuth'));
      return;
    }

    // Validate inputs
    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage(t('errors.allFieldsRequired'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage(t('errors.passwordsDoNotMatch'));
      return;
    }

    // Check password length (min 8 characters)
    if (newPassword.length < 8) {
      setErrorMessage(t('errors.passwordTooShort'));
      return;
    }

    // Check for uppercase letter
    if (!/[A-Z]/.test(newPassword)) {
      setErrorMessage(t('errors.passwordRequiresUppercase'));
      return;
    }

    // Check for lowercase letter
    if (!/[a-z]/.test(newPassword)) {
      setErrorMessage(t('errors.passwordRequiresLowercase'));
      return;
    }

    // Check for number
    if (!/\d/.test(newPassword)) {
      setErrorMessage(t('errors.passwordRequiresNumber'));
      return;
    }

    // Check for special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) {
      setErrorMessage(t('errors.passwordRequiresSpecial'));
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updatePassword(currentPassword, newPassword);
      if (updated) {
        setSuccess(true);
        setErrorMessage(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Save cookie consent before clearing localStorage
      const cookieConsent = localStorage.getItem('cookie-consent');

      // Clear all localStorage items
      localStorage.clear();

      // Restore cookie consent
      if (cookieConsent) {
        localStorage.setItem('cookie-consent', cookieConsent);
      }

      // Call the logout function to sign out from Firebase
      await logout();

      // No need to navigate as logout already does that
    } catch (error) {
      console.error(error);
      toast.error(t('errors.logoutFailed'), '');
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      // Save cookie consent before clearing localStorage
      const cookieConsent = localStorage.getItem('cookie-consent');

      // Clear all localStorage items
      localStorage.clear();

      // Restore cookie consent
      if (cookieConsent) {
        localStorage.setItem('cookie-consent', cookieConsent);
      }

      // Even if account deletion fails, we try to cancel subscription via the API directly
      try {
        if (user) {
          // Make a direct call to the cancel-subscription API as a fallback
          const response = await fetch('/api/cancel-subscription', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId: user.uid }),
          });

          if (!response.ok) {
            console.error('Failed to cancel subscription:', await response.text());
          }
        }
      } catch (error) {
        console.error('Error directly cancelling subscription:', error);
      }

      try {
        const deleted = await deleteAccount(isGoogleUser ? undefined : deletePassword);

        if (deleted) {
          toast.success(t('accountDeleted'), '');
          setIsDeleteDialogOpen(false);
          // No need to navigate as deleteAccount already does that
        }
      } catch (error: any) {
        console.error(error);

        // Check for credential too old error
        const errorMessage = error?.message || '';
        if (
          isGoogleUser &&
          (errorMessage.includes('CREDENTIAL_TOO_OLD_LOGIN_AGAIN') ||
            errorMessage.includes('requires-recent-login'))
        ) {
          toast.error('Session expired', 'Please sign in with Google again to delete your account');

          // Close the delete dialog
          setIsDeleteDialogOpen(false);

          // Sign the user out so they can sign in fresh
          try {
            await logout();
            router.push('/login?action=delete');
          } catch (logoutError) {
            console.error('Error during logout:', logoutError);
          }
        } else {
          toast.error(t('errors.deleteFailed'), errorMessage || '');
        }
      }
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    // Initial loading state
    return (
      <Container
        centerContent
        height="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Heading>{t('loading')}</Heading>
      </Container>
    );
  }

  // Check if user is logged in
  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="container.md" mx="auto" px={4} pb={20}>
          <Box textAlign="center" mb={12} mt={10}>
            <Header
              layout="centered"
              title={t('title')}
              subtitle={t('subtitle')}
              titleLink="/"
              mb={16}
            />
          </Box>

          <VStack gap={8} align="stretch">
            {/* Subscription Section */}
            <Box
              bg={colors.contentBgColor}
              p={8}
              borderRadius="xl"
              boxShadow={elementStyles.boxShadowXl}
              width="100%"
              position="relative"
              borderTop="4px solid"
              borderColor={colors.accentColor}
            >
              <Heading as="h3" size="md" mb={6} color={colors.headingColor}>
                {t('subscription.title')}
              </Heading>

              {isLoadingSubscription ? (
                <Flex justify="center" py={4}>
                  <Text>{t('subscription.loadingSubscription')}</Text>
                </Flex>
              ) : (
                <>
                  <Field.Root width="100%" mb={6}>
                    <Field.Label color={colors.textColor} fontWeight="medium">
                      {t('subscription.status')}
                    </Field.Label>
                    <Input
                      value={getSubscriptionStatusText(subscription || undefined)}
                      readOnly
                      bg={colors.inputBg}
                      borderColor={colors.inputBorderColor}
                      p={2}
                      _focus={{
                        borderColor: colors.inputFocusBorderColor,
                        boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                      }}
                    />
                  </Field.Root>

                  {subscription?.status === SubscriptionStatus.ACTIVE && (
                    <Field.Root width="100%" mb={6}>
                      <Field.Label color={colors.textColor} fontWeight="medium">
                        {t('subscription.currentPeriodEnds')}
                      </Field.Label>
                      <Input
                        value={formatDate(subscription.currentPeriodEnd)}
                        readOnly
                        bg={colors.inputBg}
                        borderColor={colors.inputBorderColor}
                        p={2}
                        _focus={{
                          borderColor: colors.inputFocusBorderColor,
                          boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                        }}
                      />
                    </Field.Root>
                  )}

                  {subscription?.status === SubscriptionStatus.ACTIVE &&
                    subscription?.cancelAtPeriodEnd && (
                      <Field.Root width="100%" mb={6}>
                        <Field.Label color={colors.textColor} fontWeight="medium">
                          {t('subscription.accessUntil')}
                        </Field.Label>
                        <Input
                          value={formatDate(subscription.currentPeriodEnd)}
                          readOnly
                          bg={colors.inputBg}
                          borderColor={colors.inputBorderColor}
                          p={2}
                          _focus={{
                            borderColor: colors.inputFocusBorderColor,
                            boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                          }}
                        />
                        <Field.HelperText color="yellow.500">
                          {(() => {
                            try {
                              return t('subscription.canceledMessage');
                            } catch {
                              // Fallback if translation is missing
                              return 'Your subscription will remain active until the end of the current billing period.';
                            }
                          })()}
                        </Field.HelperText>
                      </Field.Root>
                    )}

                  <Box width="100%" mt={8}>
                    <Flex justify="center" flexDir="column" gap={3}>
                      {subscription?.status === SubscriptionStatus.FREE ? (
                        <>
                          <Button
                            onClick={handleUpgradeSubscription}
                            disabled={isLoadingSubscription}
                            variant="primary"
                            width="full"
                          >
                            {isLoadingSubscription ? t('loading') : t('subscription.upgradeButton')}
                          </Button>
                          <Button
                            onClick={() =>
                              dialogService.openDialog('pricing', { source: 'profile' })
                            }
                            variant="outline"
                            width="full"
                          >
                            {t('subscription.viewPricingButton')}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            onClick={handleManageSubscription}
                            disabled={isLoadingSubscription}
                            variant={
                              subscription?.status === SubscriptionStatus.ACTIVE &&
                              !subscription?.cancelAtPeriodEnd
                                ? 'primary'
                                : 'outline'
                            }
                            colorScheme={
                              subscription?.status === SubscriptionStatus.ACTIVE &&
                              !subscription?.cancelAtPeriodEnd
                                ? undefined
                                : 'green'
                            }
                            width={['full', 'auto']}
                          >
                            {isLoadingSubscription
                              ? t('loading')
                              : subscription?.status === SubscriptionStatus.ACTIVE &&
                                  !subscription?.cancelAtPeriodEnd
                                ? t('subscription.manageButton')
                                : t('subscription.reactivateButton')}
                          </Button>
                        </>
                      )}
                    </Flex>
                  </Box>
                </>
              )}
            </Box>

            <Box height="1px" bg="gray.200" my={4} />

            <Box
              bg={colors.contentBgColor}
              p={8}
              borderRadius="xl"
              boxShadow={elementStyles.boxShadowXl}
              width="100%"
              position="relative"
              borderTop="4px solid"
              borderColor={colors.accentColor}
            >
              {/* Email display */}
              <Field.Root width="100%" mb={6}>
                <Field.Label color={colors.textColor} fontWeight="medium">
                  {t('emailLabel')}
                </Field.Label>
                <Input
                  value={user.email || ''}
                  readOnly
                  bg={colors.inputBg}
                  borderColor={colors.inputBorderColor}
                  p={2}
                  _focus={{
                    borderColor: colors.inputFocusBorderColor,
                    boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                  }}
                />
              </Field.Root>

              <Box
                borderBottomWidth="1px"
                borderColor={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}
                my={6}
              />

              {/* Password change section */}
              <Heading as="h3" size="md" mb={4} color={colors.headingColor}>
                {t('passwordSection')}
              </Heading>

              <Text mb={4} fontSize="sm" color={isDark ? 'gray.400' : 'gray.600'}>
                {t('passwordInfo')}
              </Text>

              {errorMessage && (
                <Box
                  p={3}
                  bg={isDark ? 'rgba(254, 178, 178, 0.2)' : 'red.100'}
                  color={isDark ? 'red.200' : 'red.800'}
                  mb={4}
                  borderRadius="md"
                >
                  {errorMessage}
                </Box>
              )}

              {success && (
                <Box
                  p={3}
                  bg={isDark ? 'rgba(47, 133, 90, 0.2)' : 'green.100'}
                  color={isDark ? 'green.200' : 'green.800'}
                  mb={4}
                  borderRadius="md"
                >
                  {t('successMessage')}
                </Box>
              )}

              <form onSubmit={handleUpdatePassword}>
                <VStack
                  gap={4}
                  opacity={isGoogleUser ? 0.6 : 1}
                  pointerEvents={isGoogleUser ? 'none' : 'auto'}
                >
                  <Field.Root width="100%">
                    <Field.Label color={colors.textColor} fontWeight="medium">
                      {t('currentPasswordLabel')}
                    </Field.Label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      placeholder={t('currentPasswordPlaceholder')}
                      bg={colors.inputBg}
                      borderColor={colors.inputBorderColor}
                      p={2}
                      _focus={{
                        borderColor: colors.inputFocusBorderColor,
                        boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                      }}
                      _hover={{
                        bg: colors.textareaHoverBg,
                      }}
                    />
                  </Field.Root>

                  <Field.Root width="100%">
                    <Field.Label color={colors.textColor} fontWeight="medium">
                      {t('newPasswordLabel')}
                    </Field.Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder={t('newPasswordPlaceholder')}
                      bg={colors.inputBg}
                      borderColor={colors.inputBorderColor}
                      p={2}
                      _focus={{
                        borderColor: colors.inputFocusBorderColor,
                        boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                      }}
                      _hover={{
                        bg: colors.textareaHoverBg,
                      }}
                    />
                    <Text fontSize="xs" color={isDark ? 'gray.400' : 'gray.600'} mt={1}>
                      {tRegister('passwordRequirements')}
                    </Text>
                  </Field.Root>

                  <Field.Root width="100%">
                    <Field.Label color={colors.textColor} fontWeight="medium">
                      {t('confirmPasswordLabel')}
                    </Field.Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder={t('confirmPasswordPlaceholder')}
                      bg={colors.inputBg}
                      borderColor={colors.inputBorderColor}
                      p={2}
                      _focus={{
                        borderColor: colors.inputFocusBorderColor,
                        boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                      }}
                      _hover={{
                        bg: colors.textareaHoverBg,
                      }}
                    />
                  </Field.Root>

                  <Button
                    type="submit"
                    variant="primary"
                    width="full"
                    mt={4}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t('updatingButton') : t('updateButton')}
                  </Button>
                </VStack>
              </form>

              <Box textAlign="center" mt={6}>
                <VStack gap={4} width="100%">
                  <Link href="/editor" passHref legacyBehavior>
                    <Button variant="ghost" color={colors.accentColor} w="full">
                      {t('backToEditor')}
                    </Button>
                  </Link>

                  {/* Account Actions */}
                  <Box
                    borderTopWidth="1px"
                    borderColor={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}
                    pt={6}
                    width="100%"
                  >
                    <Heading as="h3" size="md" mb={4} color={colors.headingColor}>
                      {t('accountActions')}
                    </Heading>

                    <VStack gap={3} width="100%">
                      <Button
                        variant="outline"
                        colorScheme="blue"
                        width="full"
                        onClick={handleLogout}
                      >
                        {t('logout')}
                      </Button>

                      <Button
                        colorPalette="red"
                        width="full"
                        onClick={() => setIsDeleteDialogOpen(true)}
                      >
                        {t('deleteAccount')}
                      </Button>
                    </VStack>
                  </Box>
                </VStack>
              </Box>
            </Box>
          </VStack>
        </Box>
      </ContentContainer>

      {/* Delete Account Confirmation Dialog */}
      <Dialog.Root
        open={isDeleteDialogOpen}
        onOpenChange={e => e?.open === false && setIsDeleteDialogOpen(false)}
      >
        <Portal>
          <Dialog.Backdrop
            bg="blackAlpha.600"
            backdropFilter="blur(4px)"
            transition="all 0.2s ease-in-out"
          />
          <Dialog.Positioner>
            <Box pt="10vh">
              <Dialog.Content
                bg={colors.contentBgColor}
                borderColor={colors.borderColor}
                borderWidth="1px"
                borderRadius="lg"
                boxShadow={elementStyles.boxShadowXl}
                p={0}
                maxW="420px"
                overflow="hidden"
              >
                <Box
                  bg={isDark ? 'red.900' : 'red.50'}
                  p={4}
                  borderBottomWidth="1px"
                  borderBottomColor={isDark ? 'red.800' : 'red.100'}
                >
                  <Flex align="center" gap={3}>
                    <Box
                      bg={colorMode === 'dark' ? 'red.500' : 'red.500'}
                      p={2}
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <AlertTriangle size={18} color={colorMode === 'dark' ? 'white' : 'white'} />
                    </Box>
                    <Dialog.Title
                      fontWeight="bold"
                      fontSize="xl"
                      color={isDark ? 'white' : 'red.700'}
                    >
                      {t('deleteAccountConfirmation')}
                    </Dialog.Title>
                  </Flex>
                </Box>

                <Box px={6} py={5}>
                  <Dialog.Body p={0}>
                    <Flex flexDirection="column" gap={4}>
                      <Text fontWeight="medium" fontSize="md">
                        {t('deleteAccountWarning')}
                      </Text>

                      {!isGoogleUser && (
                        <Box mt={4}>
                          <Text fontSize="sm" color={colors.mutedTextColor} mb={3}>
                            {t('enterPasswordToConfirm')}
                          </Text>
                          <Field.Root width="100%">
                            <Field.Label color={colors.textColor} fontWeight="medium">
                              {t('currentPasswordLabel')}
                            </Field.Label>
                            <Input
                              type="password"
                              value={deletePassword}
                              onChange={e => setDeletePassword(e.target.value)}
                              placeholder={t('currentPasswordPlaceholder')}
                              bg={colors.inputBg}
                              borderColor={colors.inputBorderColor}
                              p={2}
                              _focus={{
                                borderColor: colors.inputFocusBorderColor,
                                boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                              }}
                              _hover={{
                                bg: colors.textareaHoverBg,
                              }}
                            />
                          </Field.Root>
                        </Box>
                      )}
                    </Flex>
                  </Dialog.Body>

                  <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={8}>
                    <Dialog.CloseTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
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

                    <Button colorScheme="red" onClick={handleDeleteAccount} loading={isDeleting}>
                      {t('confirmDelete')}
                    </Button>
                  </Dialog.Footer>
                </Box>
              </Dialog.Content>
            </Box>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </BackgroundContainer>
  );
}
