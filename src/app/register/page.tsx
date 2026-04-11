'use client';

import { Button, Input, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { AuthInlineAlert, FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { validatePasswordStrength } from '@/lib/validatePassword';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, register, googleLogin, error, clearError, loading } = useAuth();
  const router = useRouter();
  const { colors } = useThemeValues();
  const t = useTranslations('auth.register');

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/editor');
    }
  }, [user, router]);

  // Show error message if there's an authentication error
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      setErrorMessage(error);
      clearError();
    }
  }, [error, clearError]);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();

    // Validate inputs
    if (!email || !password || !confirmPassword) {
      setErrorMessage(t('errors.allFieldsRequired'));
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(t('errors.passwordsDoNotMatch'));
      return;
    }

    const passwordCheck = validatePasswordStrength(password);
    if (passwordCheck !== true) {
      setErrorMessage(t(`errors.${passwordCheck}`));
      return;
    }

    setIsSubmitting(true);
    try {
      await register(email, password);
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

  if (loading) {
    return <FullPageLoading fillViewport showSpinner={false} message={t('loading')} />;
  }

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="600px">
      <Section accentColor={colors.accentColor}>
        {errorMessage && <AuthInlineAlert variant="error">{errorMessage}</AuthInlineAlert>}

        <form onSubmit={handleRegister}>
          <VStack gap={4}>
            <Input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              required
              label={t('emailLabel')}
            />

            <Input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              required
              label={t('passwordLabel')}
            />
            <Text fontSize="xs" color={colors.mutedTextColor} mt={1}>
              {t('passwordRequirements')}
            </Text>

            <Input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder={t('confirmPasswordPlaceholder')}
              required
              label={t('confirmPasswordLabel')}
            />

            <Button type="submit" variant="primary" width="full" mt={4} disabled={isSubmitting}>
              {isSubmitting ? t('registeringButton') : t('registerButton')}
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
            disabled={isSubmitting}
          >
            <Flex align="center" gap={2} justify="center">
              <FcGoogle size={20} />
              <Text>{isSubmitting ? t('googleConnectingButton') : t('googleButton')}</Text>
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
