'use client';

import { Button, ConfirmationDialog, useColorMode, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { subscriptionService } from '@/services';
import {
  Box,
  Button as ChakraButton,
  Field,
  Flex,
  Heading,
  Input,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { FormEvent, useEffect, useRef, useState } from 'react';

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
  const { colors } = useThemeValues();
  const isDark = colorMode === 'dark';
  const t = useTranslations('auth.profile');
  const tRegister = useTranslations('auth.register');
  const toast = useToast();
  const isGoogleUser = user?.providerData[0]?.providerId === 'google.com';
  const cancelRef = useRef<HTMLButtonElement>(null);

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
      <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="container.md">
        <Box textAlign="center" py={10}>
          <Text fontSize="xl" color={colors.textColor}>
            {t('loading')}
          </Text>
        </Box>
      </PageContainer>
    );
  }

  // Check if user is logged in
  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="container.md">
      {loading ? (
        <Box textAlign="center" py={10}>
          <Text fontSize="xl" color={colors.textColor}>
            {t('subscription.loadingSubscription')}
          </Text>
        </Box>
      ) : user ? (
        <VStack gap={8} width="100%" align="stretch">
          <Section>
            <VStack gap={4} align="stretch">
              <Heading size="md" color={colors.headingColor} mb={2}>
                {t('emailLabel')}
              </Heading>
              <Box>
                <Text color={colors.textColor} fontWeight="medium">
                  {t('emailLabel')}
                </Text>
                <Text color={colors.mutedTextColor}>{user.email}</Text>
              </Box>
              <Button variant="outline" width="fit-content" onClick={handleLogout}>
                {t('logout')}
              </Button>
            </VStack>
          </Section>

          <Section>
            <VStack gap={4} align="stretch">
              <Heading size="md" color={colors.headingColor} mb={2}>
                {t('subscription.title')}
              </Heading>

              {isLoadingSubscription ? (
                <Text color={colors.textColor}>{t('subscription.loadingSubscription')}</Text>
              ) : (
                <>
                  <Box>
                    <Text color={colors.textColor} fontWeight="medium">
                      {t('subscription.status')}
                    </Text>
                    <Text color={colors.mutedTextColor}>
                      {getSubscriptionStatusText(subscription)}
                    </Text>
                  </Box>

                  {subscription && subscription.status === SubscriptionStatus.ACTIVE && (
                    <>
                      <Box>
                        <Text color={colors.textColor} fontWeight="medium">
                          {t('subscription.accessUntil')}
                        </Text>
                        <Text color={colors.mutedTextColor}>
                          {formatDate(subscription.currentPeriodEnd)}
                        </Text>
                      </Box>

                      <Button
                        variant="outline"
                        width="fit-content"
                        onClick={handleManageSubscription}
                        disabled={isLoadingSubscription}
                      >
                        {t('subscription.manageButton')}
                      </Button>
                    </>
                  )}

                  {(!subscription ||
                    subscription.status === SubscriptionStatus.CANCELED ||
                    subscription.status === SubscriptionStatus.FREE) && (
                    <Button
                      variant="primary"
                      width="fit-content"
                      onClick={handleUpgradeSubscription}
                      disabled={isLoadingSubscription}
                    >
                      {t('subscription.upgradeButton')}
                    </Button>
                  )}
                </>
              )}
            </VStack>
          </Section>

          {!isGoogleUser && (
            <Section>
              <VStack gap={4} align="stretch">
                <Heading size="md" color={colors.headingColor} mb={2}>
                  {t('passwordSection')}
                </Heading>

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

                <form onSubmit={handleUpdatePassword}>
                  <VStack gap={4} align="stretch">
                    <Field.Root>
                      <Field.Label color={colors.textColor} fontWeight="medium">
                        {t('currentPasswordLabel')}
                      </Field.Label>
                      <Input
                        type="password"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        placeholder={t('currentPasswordPlaceholder')}
                        required
                        bg={colors.inputBg}
                        borderColor={colors.inputBorderColor}
                        _focus={{
                          borderColor: colors.inputFocusBorderColor,
                          boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                        }}
                        _hover={{
                          bg: colors.textareaHoverBg,
                        }}
                      />
                    </Field.Root>

                    <Field.Root>
                      <Field.Label color={colors.textColor} fontWeight="medium">
                        {t('newPasswordLabel')}
                      </Field.Label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder={t('newPasswordPlaceholder')}
                        required
                        bg={colors.inputBg}
                        borderColor={colors.inputBorderColor}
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

                    <Field.Root>
                      <Field.Label color={colors.textColor} fontWeight="medium">
                        {t('confirmPasswordLabel')}
                      </Field.Label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder={t('confirmPasswordPlaceholder')}
                        required
                        bg={colors.inputBg}
                        borderColor={colors.inputBorderColor}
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
                      width="fit-content"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? t('updatingButton') : t('updateButton')}
                    </Button>
                  </VStack>
                </form>
              </VStack>
            </Section>
          )}

          <Section>
            <VStack gap={4} align="stretch">
              <Heading size="md" color="red.500" mb={2}>
                {t('deleteAccount')}
              </Heading>
              <Text color={colors.mutedTextColor}>{t('deleteAccountWarning')}</Text>
              <ChakraButton
                width="fit-content"
                onClick={() => setIsDeleteDialogOpen(true)}
                color="white"
                bg="red.500"
                _hover={{ bg: 'red.600' }}
                borderColor="red.500"
                borderWidth="1px"
                py={3}
                px={5}
                height="auto"
                fontSize="md"
                fontWeight="medium"
                borderRadius="md"
              >
                <Flex align="center" gap={2}>
                  <Trash2 size={16} />
                  <Text>{t('deleteAccount')}</Text>
                </Flex>
              </ChakraButton>
            </VStack>
          </Section>
        </VStack>
      ) : null}

      {/* Delete Account Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
        title={t('deleteAccountConfirmation')}
        message={
          <>
            <Text mb={4}>{t('deleteAccountWarning')}</Text>
            {!shouldContinueDelete && !isGoogleUser && (
              <Box mt={4}>
                <Field.Label color={colors.textColor} mb={2}>
                  {t('currentPasswordLabel')}
                </Field.Label>
                <Input
                  type="password"
                  value={deletePassword}
                  onChange={e => setDeletePassword(e.target.value)}
                  placeholder={t('currentPasswordPlaceholder')}
                  bg={colors.inputBg}
                  borderColor={colors.inputBorderColor}
                  _focus={{
                    borderColor: colors.inputFocusBorderColor,
                    boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                  }}
                />
              </Box>
            )}
          </>
        }
        confirmButtonText={isDeleting ? 'Deleting...' : t('confirmDelete')}
        cancelRef={cancelRef as any}
        isDestructive={true}
        additionalMessage={t('enterPasswordToConfirm')}
      />
    </PageContainer>
  );
}
