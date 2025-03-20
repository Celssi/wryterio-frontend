'use client';

import { Button, useThemeValues } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Container, Field, Flex, Input, Text, VStack } from '@chakra-ui/react';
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

    // Check password length (min 8 characters)
    if (password.length < 8) {
      setErrorMessage(t('errors.passwordTooShort'));
      return;
    }

    // Check for uppercase letter
    if (!/[A-Z]/.test(password)) {
      setErrorMessage(t('errors.passwordRequiresUppercase'));
      return;
    }

    // Check for lowercase letter
    if (!/[a-z]/.test(password)) {
      setErrorMessage(t('errors.passwordRequiresLowercase'));
      return;
    }

    // Check for number
    if (!/\d/.test(password)) {
      setErrorMessage(t('errors.passwordRequiresNumber'));
      return;
    }

    // Check for special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      setErrorMessage(t('errors.passwordRequiresSpecial'));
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
    // Initial loading state
    return (
      <Container
        centerContent
        height="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Text fontSize="xl" color={colors.textColor}>
          {t('loading')}
        </Text>
      </Container>
    );
  }

  return (
    <PageContainer title={t('title')} subtitle={t('subtitle')} maxWidth="600px">
      <Section accentColor={colors.accentColor}>
        {errorMessage && (
          <Box p={3} bg={colors.authErrorBg} color={colors.authErrorColor} mb={4} borderRadius="md">
            {errorMessage}
          </Box>
        )}

        <form onSubmit={handleRegister}>
          <VStack gap={4}>
            <Field.Root width="100%">
              <Field.Label color={colors.textColor} fontWeight="medium">
                {t('emailLabel')}
              </Field.Label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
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

            <Field.Root width="100%">
              <Field.Label color={colors.textColor} fontWeight="medium">
                {t('passwordLabel')}
              </Field.Label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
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
                {t('passwordRequirements')}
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
            variant="secondary"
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
