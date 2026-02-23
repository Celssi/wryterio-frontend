'use client';

import { Button, Input, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, MouseEvent, useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetEmailSent, setIsResetEmailSent] = useState(false);
  const { user, login, googleLogin, error, clearError, resetPassword } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAccountDeletion = searchParams.get('action') === 'delete';
  const { colors } = useThemeValues();
  const t = useTranslations('auth.login');

  // Redirect if already logged in (but not if re-authenticating for account deletion)
  useEffect(() => {
    if (user) {
      if (isAccountDeletion) {
        // If user successfully logged in for account deletion, redirect to profile
        router.push('/profile?continue_delete=true');
      } else {
        router.push('/editor');
      }
    }
  }, [user, router, isAccountDeletion]);

  // Show error message if there's an authentication error
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      setErrorMessage(error);
      clearError();
    }
  }, [error, clearError]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage(t('errors.credentialsRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    try {
      await googleLogin();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: MouseEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage(t('errors.emailRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await resetPassword(email);
      if (success) {
        setIsResetEmailSent(true);
        setErrorMessage(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="600px">
      <Section accentColor={colors.accentColor}>
        {isAccountDeletion && (
          <Box
            p={3}
            bg={colors.authDeleteWarningBg}
            color={colors.authDeleteWarningColor}
            mb={4}
            borderRadius="md"
            borderLeftWidth="4px"
            borderLeftColor={colors.authDeleteWarningBorder}
          >
            {t('sessionExpiredSignIn')}
          </Box>
        )}

        {errorMessage && (
          <Box p={3} bg={colors.authErrorBg} color={colors.authErrorColor} mb={4} borderRadius="md">
            {errorMessage}
          </Box>
        )}

        {isResetEmailSent && (
          <Box
            p={3}
            bg={colors.alertSuccessBg}
            color={colors.alertSuccessIconColor}
            mb={4}
            borderRadius="md"
          >
            {t('resetEmailSent')}
          </Box>
        )}

        <form onSubmit={handleLogin}>
          <VStack gap={4}>
            <Input
              type="email"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                setErrorMessage(null);
              }}
              placeholder={t('emailPlaceholder')}
              required
              label={t('emailLabel')}
            />

            <Input
              type="password"
              value={password}
              onChange={e => {
                setPassword(e.target.value);
                setErrorMessage(null);
              }}
              placeholder={t('passwordPlaceholder')}
              required
              label={t('passwordLabel')}
            />

            <Button
              type="submit"
              disabled={isSubmitting}
              variant={isAccountDeletion ? 'danger' : 'primary'}
              w="full"
            >
              {isSubmitting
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
              disabled={isSubmitting}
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
            disabled={isSubmitting}
            variant={isAccountDeletion ? 'danger' : 'outline'}
          >
            <Flex align="center" gap={2} justify="center">
              <FcGoogle size={20} />
              <Text>
                {isSubmitting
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
