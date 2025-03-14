'use client';

import { BackgroundContainer } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Container, Field, Flex, Heading, Input, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, login, googleLogin, error, clearError } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAccountDeletion = searchParams.get('action') === 'delete';
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const isDark = colorMode === 'dark';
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

  return (
    <BackgroundContainer
      minH="calc(100vh - 150px)"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Container
        maxW="md"
        py={12}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        minH="80vh"
        zIndex="999"
      >
        <VStack gap={8} align="stretch">
          <Box textAlign="center">
            <Heading
              size="xl"
              color={colors.headingColor}
              bgGradient={colors.titleGradient}
              bgClip="text"
            >
              {isAccountDeletion ? 'Re-authenticate to Delete Account' : t('title')}
            </Heading>
            <Text mt={4} color={colors.textColor}>
              {isAccountDeletion
                ? 'For security reasons, you need to sign in again before deleting your account'
                : t('subtitle')}
            </Text>
          </Box>

          <Box
            bg={isDark ? colors.contentBgColor : 'white'}
            p={8}
            borderRadius="lg"
            boxShadow={elementStyles.boxShadowLg}
            borderWidth="1px"
            borderColor={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}
            backdropFilter="blur(10px)"
          >
            {isAccountDeletion && (
              <Box
                p={3}
                bg={isDark ? 'rgba(254, 215, 215, 0.2)' : 'red.50'}
                color={isDark ? 'red.200' : 'red.800'}
                mb={4}
                borderRadius="md"
                borderLeftWidth="4px"
                borderLeftColor={isDark ? 'red.500' : 'red.500'}
              >
                Your session has expired. Sign in again to complete the account deletion process.
              </Box>
            )}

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

            <form onSubmit={handleLogin}>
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
                </Field.Root>

                <Button
                  type="submit"
                  variant="primary"
                  width="full"
                  mt={4}
                  disabled={isSubmitting}
                  colorScheme={isAccountDeletion ? 'red' : undefined}
                >
                  {isSubmitting
                    ? t('loggingInButton')
                    : isAccountDeletion
                      ? 'Sign in to Continue'
                      : t('loginButton')}
                </Button>
              </VStack>
            </form>

            <Box my={6}>
              <Flex align="center" my={4}>
                <Box flex="1" h="1px" bg={isDark ? 'rgba(255,255,255,0.2)' : 'gray.200'} />
                <Text mx={2} fontSize="sm" color={isDark ? 'gray.400' : 'gray.500'}>
                  {t('orDivider')}
                </Text>
                <Box flex="1" h="1px" bg={isDark ? 'rgba(255,255,255,0.2)' : 'gray.200'} />
              </Flex>

              <Button
                onClick={handleGoogleLogin}
                width="full"
                variant="secondary"
                disabled={isSubmitting}
                colorScheme={isAccountDeletion ? 'red' : undefined}
              >
                <Flex align="center" gap={2} justify="center">
                  <FcGoogle size={20} />
                  <Text>
                    {isSubmitting
                      ? t('googleConnectingButton')
                      : isAccountDeletion
                        ? 'Continue with Google'
                        : t('googleButton')}
                  </Text>
                </Flex>
              </Button>
            </Box>

            {!isAccountDeletion && (
              <Text mt={4} textAlign="center" color={colors.textColor}>
                {t('noAccountText')}{' '}
                <Link href="/register" passHref>
                  <Box
                    as="span"
                    color={colors.accentColor}
                    _hover={{ textDecoration: 'underline' }}
                  >
                    {t('registerLink')}
                  </Box>
                </Link>
              </Text>
            )}
          </Box>
        </VStack>
      </Container>
    </BackgroundContainer>
  );
}
