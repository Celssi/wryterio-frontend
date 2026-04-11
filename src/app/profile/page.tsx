'use client';

import {
  Button,
  ColorModeButton,
  ConfirmationDialog,
  Input,
  LanguageSelector,
  useThemeValues,
} from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { AuthInlineAlert } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { validatePasswordStrength } from '@/lib/validatePassword';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { generateApiToken, subscriptionService } from '@/services';
import { Box, Field, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import { Copy, Key, Trash2 } from 'lucide-react';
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
  const [apiToken, setApiToken] = useState<string | null>(null);
  const [isGeneratingToken, setIsGeneratingToken] = useState(false);
  const { user, updatePassword, logout, deleteAccount, error, clearError, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldContinueDelete = searchParams.get('continue_delete') === 'true';
  const { colors } = useThemeValues();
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

    const passwordCheck = validatePasswordStrength(newPassword);
    if (passwordCheck !== true) {
      setErrorMessage(t(`errors.${passwordCheck}`));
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

  if (loading || isDeleting) {
    // Initial loading state
    return (
      <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="800px">
        <VStack gap={8} width="100%" align="stretch">
          <Section>
            <Box textAlign="center" py={4}>
              <Text fontSize="xl" color={colors.textColor}>
                {t('loading')}
              </Text>
            </Box>
          </Section>
        </VStack>
      </PageContainer>
    );
  }

  // Check if user is logged in
  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="800px">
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
              {t('languageTitle')}
            </Heading>
            <Box bg={colors.wordCountBg} borderRadius="lg" p={1.5} width="fit-content" maxW="100%">
              <LanguageSelector />
            </Box>
          </VStack>
        </Section>

        <Section>
          <VStack gap={4} align="stretch">
            <Heading size="md" color={colors.headingColor} mb={2}>
              {t('themeTitle')}
            </Heading>
            <Box bg={colors.wordCountBg} borderRadius="lg" p={1.5} width="fit-content" maxW="100%">
              <ColorModeButton variant="outline" borderRadius="md" minWidth="unset" />
            </Box>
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
                  <Text mt={2} fontSize="sm" color={colors.mutedTextColor}>
                    {t('subscription.patreonNotice')}
                  </Text>
                </Box>

                {subscription && subscription.status === SubscriptionStatus.ACTIVE && (
                  <Button
                    variant="outline"
                    width="fit-content"
                    onClick={() => window.open('https://www.patreon.com/StoriesbyLauri', '_blank')}
                    disabled={isLoadingSubscription}
                  >
                    {t('subscription.manageButton')}
                  </Button>
                )}

                {(!subscription ||
                  subscription.status === SubscriptionStatus.CANCELED ||
                  subscription.status === SubscriptionStatus.FREE) && (
                  <Button
                    variant="primary"
                    width="fit-content"
                    onClick={() => {
                      window.location.href = '/api/auth/patreon';
                    }}
                    disabled={isLoadingSubscription}
                  >
                    {t('subscription.upgradeButton')}
                  </Button>
                )}
              </>
            )}
          </VStack>
        </Section>

        <Section>
          <VStack gap={4} align="stretch">
            <Heading size="md" color={colors.headingColor} mb={2}>
              {t('apiToken.title')}
            </Heading>
            <Text color={colors.mutedTextColor}>{t('apiToken.description')}</Text>
            {apiToken ? (
              <VStack gap={2} align="stretch" width="100%">
                <Text color={colors.textColor} fontWeight="medium" fontSize="sm">
                  {t('apiToken.tokenLabel')}
                </Text>
                <Flex gap={2} align="center">
                  <Box
                    flex={1}
                    p={3}
                    bg={colors.inputBg}
                    borderRadius="md"
                    fontFamily="mono"
                    fontSize="sm"
                    overflow="hidden"
                    textOverflow="ellipsis"
                  >
                    {apiToken}
                  </Box>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(apiToken);
                      toast.success(t('apiToken.copied'), '');
                    }}
                  >
                    <Copy size={16} />
                  </Button>
                </Flex>
                <Button variant="outline" width="fit-content" onClick={() => setApiToken(null)}>
                  {t('apiToken.closeButton')}
                </Button>
              </VStack>
            ) : (
              <Button
                variant="outline"
                width="fit-content"
                onClick={async () => {
                  setIsGeneratingToken(true);
                  try {
                    const token = await generateApiToken();
                    setApiToken(token);
                  } catch (err: any) {
                    toast.error('Error', err?.message || 'Failed to generate token');
                  } finally {
                    setIsGeneratingToken(false);
                  }
                }}
                disabled={isGeneratingToken}
              >
                <Flex align="center" gap={2}>
                  <Key size={16} />
                  <Text>
                    {isGeneratingToken
                      ? t('apiToken.generatingButton')
                      : t('apiToken.generateButton')}
                  </Text>
                </Flex>
              </Button>
            )}
          </VStack>
        </Section>

        {!isGoogleUser && (
          <Section>
            <VStack gap={4} align="stretch">
              <Heading size="md" color={colors.headingColor} mb={2}>
                {t('passwordSection')}
              </Heading>

              {errorMessage && <AuthInlineAlert variant="error">{errorMessage}</AuthInlineAlert>}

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
                      p={2}
                      _focus={{
                        borderColor: colors.inputFocusBorderColor,
                        boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                      }}
                      _hover={{
                        bg: colors.textareaHoverBg,
                      }}
                    />
                    <Text fontSize="xs" color={colors.mutedTextColor} mt={1}>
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
          <Flex gap={8} direction="column">
            <Heading size="md" color="red.500">
              {t('deleteAccount')}
            </Heading>
            <Text color={colors.mutedTextColor}>{t('deleteAccountWarning')}</Text>
            <Button onClick={() => setIsDeleteDialogOpen(true)} w="fit-content" variant="danger">
              <Flex align="center" gap={2}>
                <Trash2 size={16} />
                <Text>{t('deleteAccount')}</Text>
              </Flex>
            </Button>
          </Flex>
        </Section>
      </VStack>

      {/* Delete Account Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
        title={t('deleteAccountConfirmation')}
        message={
          <Flex gap={4} direction="column">
            <Text mb={4}>{t('deleteAccountWarning')}</Text>
            {!shouldContinueDelete && !isGoogleUser && (
              <Input
                label={t('currentPasswordLabel')}
                type="password"
                value={deletePassword}
                onChange={e => setDeletePassword(e.target.value)}
                placeholder={t('currentPasswordPlaceholder')}
              />
            )}
          </Flex>
        }
        confirmButtonText={isDeleting ? 'Deleting...' : t('confirmDelete')}
        cancelRef={cancelRef as any}
        isDestructive={true}
        additionalMessage={t('enterPasswordToConfirm')}
      />
    </PageContainer>
  );
}
