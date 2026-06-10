'use client';

import { ConfirmationDialog, Input, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { validatePasswordStrength } from '@/lib/validatePassword';
import { generateApiToken, subscriptionService } from '@/services';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { FormEvent, useEffect, useReducer, useRef } from 'react';

import { clearLocalStoragePreservingCookieConsent } from './profileHelpers';
import { initialProfileState, profileReducer } from './profileReducer';
import {
  ProfileAccountSection,
  ProfileApiTokenSection,
  ProfileDeleteSection,
  ProfileLanguageSection,
  ProfilePasswordSection,
  ProfileSubscriptionSection,
  ProfileThemeSection,
} from './profileSections';

export function ClientProfilePage() {
  const [state, dispatch] = useReducer(profileReducer, initialProfileState);
  const { user, updatePassword, logout, deleteAccount, error, clearError, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldContinueDelete = searchParams.get('continue_delete') === 'true';
  const { colors } = useThemeValues();
  const t = useTranslations('auth.profile');
  const toast = useToast();
  const isGoogleUser = user?.providerData[0]?.providerId === 'google.com';
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (shouldContinueDelete && user) {
      dispatch({ type: 'open_delete_dialog' });
      toast.success('Re-authentication successful', 'You can now delete your account');
      window.history.replaceState(null, '', '/profile');
    }
  }, [shouldContinueDelete, user, toast]);

  useEffect(() => {
    if (error) {
      dispatch({ type: 'patch', patch: { errorMessage: error } });
      clearError();
    }
  }, [error, clearError]);

  useEffect(() => {
    const fetchSubscription = async () => {
      if (!user) return;

      try {
        dispatch({ type: 'patch', patch: { isLoadingSubscription: true } });
        const userSubscription = await subscriptionService.getUserSubscription(user.uid);
        dispatch({ type: 'patch', patch: { subscription: userSubscription } });
      } catch (fetchError) {
        console.error('Error fetching subscription:', fetchError);
        toast.error('Error', 'Failed to load subscription information');
      } finally {
        dispatch({ type: 'patch', patch: { isLoadingSubscription: false } });
      }
    };

    void fetchSubscription();
  }, [user, toast]);

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();

    if (user?.providerData[0]?.providerId === 'google.com') {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.googleAuth') } });
      return;
    }

    if (!state.currentPassword || !state.newPassword || !state.confirmPassword) {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.allFieldsRequired') } });
      return;
    }

    if (state.newPassword !== state.confirmPassword) {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.passwordsDoNotMatch') } });
      return;
    }

    const passwordCheck = validatePasswordStrength(state.newPassword);
    if (passwordCheck !== true) {
      dispatch({ type: 'patch', patch: { errorMessage: t(`errors.${passwordCheck}`) } });
      return;
    }

    dispatch({ type: 'patch', patch: { isSubmitting: true } });
    try {
      const updated = await updatePassword(state.currentPassword, state.newPassword);
      if (updated) {
        dispatch({ type: 'reset_password_form' });
        toast.success(t('successMessage'), '');
      }
    } finally {
      dispatch({ type: 'patch', patch: { isSubmitting: false } });
    }
  };

  const handleLogout = async () => {
    try {
      clearLocalStoragePreservingCookieConsent();
      await logout();
    } catch (logoutError) {
      console.error(logoutError);
      toast.error(t('errors.logoutFailed'), '');
    }
  };

  const handleDeleteAccount = async () => {
    dispatch({ type: 'patch', patch: { isDeleting: true } });
    try {
      clearLocalStoragePreservingCookieConsent();

      try {
        const deleted = await deleteAccount(isGoogleUser ? undefined : state.deletePassword);

        if (deleted) {
          toast.success(t('accountDeleted'), '');
          dispatch({ type: 'close_delete_dialog' });
        }
      } catch (deleteError: unknown) {
        console.error(deleteError);

        const errorMessage =
          deleteError instanceof Error ? deleteError.message : String(deleteError);
        if (
          isGoogleUser &&
          (errorMessage.includes('CREDENTIAL_TOO_OLD_LOGIN_AGAIN') ||
            errorMessage.includes('requires-recent-login'))
        ) {
          toast.error('Session expired', 'Please sign in with Google again to delete your account');
          dispatch({ type: 'close_delete_dialog' });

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
      dispatch({ type: 'patch', patch: { isDeleting: false } });
    }
  };

  const handleGenerateToken = async () => {
    dispatch({ type: 'patch', patch: { isGeneratingToken: true } });
    try {
      const token = await generateApiToken();
      dispatch({ type: 'patch', patch: { apiToken: token } });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate token';
      toast.error('Error', message);
    } finally {
      dispatch({ type: 'patch', patch: { isGeneratingToken: false } });
    }
  };

  if (loading || state.isDeleting) {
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

  if (!user) {
    return null;
  }

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="800px">
      <VStack gap={8} width="100%" align="stretch">
        <ProfileAccountSection colors={colors} email={user.email ?? ''} onLogout={handleLogout} />
        <ProfileLanguageSection colors={colors} />
        <ProfileThemeSection colors={colors} />
        <ProfileSubscriptionSection
          colors={colors}
          subscription={state.subscription}
          isLoadingSubscription={state.isLoadingSubscription}
        />
        <ProfileApiTokenSection
          colors={colors}
          apiToken={state.apiToken}
          isGeneratingToken={state.isGeneratingToken}
          onGenerate={handleGenerateToken}
          onCopy={async () => {
            if (state.apiToken) {
              await navigator.clipboard.writeText(state.apiToken);
              toast.success(t('apiToken.copied'), '');
            }
          }}
          onClose={() => dispatch({ type: 'patch', patch: { apiToken: null } })}
        />
        {!isGoogleUser && (
          <ProfilePasswordSection
            colors={colors}
            state={state}
            onSubmit={handleUpdatePassword}
            onFieldChange={(field, value) => dispatch({ type: 'set_field', field, value })}
          />
        )}
        <ProfileDeleteSection
          colors={colors}
          onOpenDeleteDialog={() => dispatch({ type: 'open_delete_dialog' })}
        />
      </VStack>

      <ConfirmationDialog
        isOpen={state.isDeleteDialogOpen}
        onClose={() => dispatch({ type: 'close_delete_dialog' })}
        onConfirm={handleDeleteAccount}
        title={t('deleteAccountConfirmation')}
        message={
          <Flex gap={4} direction="column">
            <Text mb={4}>{t('deleteAccountWarning')}</Text>
            {!shouldContinueDelete && !isGoogleUser && (
              <Input
                label={t('currentPasswordLabel')}
                type="password"
                value={state.deletePassword}
                onChange={e =>
                  dispatch({ type: 'set_field', field: 'deletePassword', value: e.target.value })
                }
                placeholder={t('currentPasswordPlaceholder')}
              />
            )}
          </Flex>
        }
        confirmButtonText={state.isDeleting ? 'Deleting...' : t('confirmDelete')}
        cancelRef={cancelRef as React.RefObject<HTMLButtonElement>}
        isDestructive={true}
        additionalMessage={t('enterPasswordToConfirm')}
      />
    </PageContainer>
  );
}
