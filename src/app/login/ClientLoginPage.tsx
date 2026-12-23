'use client';

import { SignedInRedirect } from '@/components/auth/SignedInRedirect';
import { Button, Input, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { AuthInlineAlert, FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { signInDestination } from '@/lib/sessionCookie';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, MouseEvent, useEffect, useReducer } from 'react';
import { FcGoogle } from 'react-icons/fc';

import { initialLoginState, loginReducer } from './loginReducer';

export function ClientLoginPage() {
  const [state, dispatch] = useReducer(loginReducer, initialLoginState);
  const { login, googleLogin, error, clearError, resetPassword, user, loading } = useAuth();
  const searchParams = useSearchParams();
  const isAccountDeletion = searchParams.get('action') === 'delete';
  const { colors } = useThemeValues();
  const t = useTranslations('auth.login');

  useEffect(() => {
    if (error) {
      dispatch({ type: 'patch', patch: { errorMessage: error } });
      clearError();
    }
  }, [error, clearError]);

  if (user) {
    return (
      <SignedInRedirect user={user} destination={signInDestination(searchParams.get('from'))} />
    );
  }

  if (loading) {
    return <FullPageLoading fillViewport showSpinner={false} message={t('loading')} />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!state.email || !state.password) {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.credentialsRequired') } });
      return;
    }

    dispatch({ type: 'patch', patch: { isSubmitting: true } });
    try {
      await login(state.email, state.password);
    } finally {
      dispatch({ type: 'patch', patch: { isSubmitting: false } });
    }
  };

  const handleGoogleLogin = async () => {
    dispatch({ type: 'patch', patch: { isSubmitting: true } });
    try {
      await googleLogin();
    } finally {
      dispatch({ type: 'patch', patch: { isSubmitting: false } });
    }
  };

  const handleForgotPassword = async (e: MouseEvent) => {
    e.preventDefault();
    if (!state.email) {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.emailRequired') } });
      return;
    }

    dispatch({ type: 'patch', patch: { isSubmitting: true } });
    try {
      const success = await resetPassword(state.email);
      if (success) {
        dispatch({ type: 'patch', patch: { isResetEmailSent: true, errorMessage: null } });
      }
    } finally {
      dispatch({ type: 'patch', patch: { isSubmitting: false } });
    }
  };

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="prose">
      <Section accentColor={colors.accentColor}>
        {isAccountDeletion && (
          <AuthInlineAlert variant="warning">{t('sessionExpiredSignIn')}</AuthInlineAlert>
        )}

        {state.errorMessage && (
          <AuthInlineAlert variant="error">{state.errorMessage}</AuthInlineAlert>
        )}

        {state.isResetEmailSent && (
          <AuthInlineAlert variant="success">{t('resetEmailSent')}</AuthInlineAlert>
        )}

        <form onSubmit={handleLogin}>
          <VStack gap={4}>
            <Input
              type="email"
              value={state.email}
              onChange={e => {
                dispatch({ type: 'patch', patch: { email: e.target.value, errorMessage: null } });
              }}
              placeholder={t('emailPlaceholder')}
              required
              label={t('emailLabel')}
            />

            <Input
              type="password"
              value={state.password}
              onChange={e => {
                dispatch({
                  type: 'patch',
                  patch: { password: e.target.value, errorMessage: null },
                });
              }}
              placeholder={t('passwordPlaceholder')}
              required
              label={t('passwordLabel')}
            />

            <Button
              type="submit"
              disabled={state.isSubmitting}
              variant={isAccountDeletion ? 'danger' : 'primary'}
              w="full"
            >
              {state.isSubmitting
                ? t('loggingInButton')
                : isAccountDeletion
                  ? t('signInToContinue')
                  : t('loginButton')}
            </Button>
          </VStack>
        </form>

        {!isAccountDeletion && (
          <Box mt={2} textAlign="right">
            <Button
              variant="ghost"
              onClick={handleForgotPassword}
              disabled={state.isSubmitting}
              color={colors.accentColor}
              _hover={{ textDecoration: 'underline' }}
            >
              {t('forgotPassword')}
            </Button>
          </Box>
        )}

        <Box my={6}>
          <Flex align="center" my={4}>
            <Box flex="1" h="1px" bg={colors.authDividerBg} />
            <Text mx={2} fontSize="sm" color={colors.authDividerColor}>
              {t('orDivider')}
            </Text>
            <Box flex="1" h="1px" bg={colors.authDividerBg} />
          </Flex>

          <Button
            onClick={handleGoogleLogin}
            width="full"
            disabled={state.isSubmitting}
            variant={isAccountDeletion ? 'danger' : 'outline'}
          >
            <Flex align="center" gap={2} justify="center">
              <FcGoogle size={20} />
              <Text>
                {state.isSubmitting
                  ? t('googleConnectingButton')
                  : isAccountDeletion
                    ? t('continueWithGoogle')
                    : t('googleButton')}
              </Text>
            </Flex>
          </Button>
        </Box>

        {!isAccountDeletion && (
          <Text mt={4} textAlign="center" color={colors.textColor}>
            {t('noAccountText')}{' '}
            <Link href="/register" passHref>
              <Box as="span" color={colors.accentColor} _hover={{ textDecoration: 'underline' }}>
                {t('registerLink')}
              </Box>
            </Link>
          </Text>
        )}
      </Section>
    </PageContainer>
  );
}
