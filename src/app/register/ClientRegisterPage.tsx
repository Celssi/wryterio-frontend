'use client';

import { SignedInRedirect } from '@/components/auth/SignedInRedirect';
import { Button, Input, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { AuthInlineAlert, FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { validatePasswordStrength } from '@/lib/validatePassword';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { FormEvent, useEffect, useReducer } from 'react';
import { FcGoogle } from 'react-icons/fc';

import { initialRegisterState, registerReducer } from './registerReducer';

export function ClientRegisterPage() {
  const [state, dispatch] = useReducer(registerReducer, initialRegisterState);
  const { register, googleLogin, error, clearError, loading, user } = useAuth();
  const { colors } = useThemeValues();
  const t = useTranslations('auth.register');

  useEffect(() => {
    if (error) {
      dispatch({ type: 'patch', patch: { errorMessage: error } });
      clearError();
    }
  }, [error, clearError]);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();

    if (!state.email || !state.password || !state.confirmPassword) {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.allFieldsRequired') } });
      return;
    }

    if (state.password !== state.confirmPassword) {
      dispatch({ type: 'patch', patch: { errorMessage: t('errors.passwordsDoNotMatch') } });
      return;
    }

    const passwordCheck = validatePasswordStrength(state.password);
    if (passwordCheck !== true) {
      dispatch({ type: 'patch', patch: { errorMessage: t(`errors.${passwordCheck}`) } });
      return;
    }

    dispatch({ type: 'patch', patch: { isSubmitting: true } });
    try {
      await register(state.email, state.password);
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

  if (user) {
    return <SignedInRedirect user={user} destination="/editor" />;
  }

  if (loading) {
    return <FullPageLoading fillViewport showSpinner={false} message={t('loading')} />;
  }

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="prose">
      <Section accentColor={colors.accentColor}>
        {state.errorMessage && (
          <AuthInlineAlert variant="error">{state.errorMessage}</AuthInlineAlert>
        )}

        <form onSubmit={handleRegister}>
          <VStack gap={4}>
            <Input
              type="email"
              value={state.email}
              onChange={e => dispatch({ type: 'patch', patch: { email: e.target.value } })}
              placeholder={t('emailPlaceholder')}
              required
              label={t('emailLabel')}
            />

            <Input
              type="password"
              value={state.password}
              onChange={e => dispatch({ type: 'patch', patch: { password: e.target.value } })}
              placeholder={t('passwordPlaceholder')}
              required
              label={t('passwordLabel')}
            />
            <Text fontSize="xs" color={colors.mutedTextColor} mt={1}>
              {t('passwordRequirements')}
            </Text>

            <Input
              type="password"
              value={state.confirmPassword}
              onChange={e =>
                dispatch({ type: 'patch', patch: { confirmPassword: e.target.value } })
              }
              placeholder={t('confirmPasswordPlaceholder')}
              required
              label={t('confirmPasswordLabel')}
            />

            <Button
              type="submit"
              variant="primary"
              width="full"
              mt={4}
              disabled={state.isSubmitting}
            >
              {state.isSubmitting ? t('registeringButton') : t('registerButton')}
            </Button>
          </VStack>
        </form>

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
            variant="outline"
            disabled={state.isSubmitting}
          >
            <Flex align="center" gap={2} justify="center">
              <FcGoogle size={20} />
              <Text>{state.isSubmitting ? t('googleConnectingButton') : t('googleButton')}</Text>
            </Flex>
          </Button>
        </Box>

        <Text mt={4} textAlign="center" color={colors.textColor}>
          {t('hasAccountText')}{' '}
          <Link href="/login" passHref>
            <Box as="span" color={colors.accentColor} _hover={{ textDecoration: 'underline' }}>
              {t('loginLink')}
            </Box>
          </Link>
        </Text>
      </Section>
    </PageContainer>
  );
}
