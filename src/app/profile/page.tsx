'use client';

import { BackgroundContainer } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Box, Container, Field, Heading, Input, Text, VStack } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';

export default function ProfilePage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const { user, updatePassword, error, clearError, loading } = useAuth();
  const router = useRouter();
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const isDark = colorMode === 'dark';
  const t = useTranslations('auth.profile');
  const tRegister = useTranslations('auth.register');
  const toast = useToast();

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

  const isGoogleUser = user.providerData[0]?.providerId === 'google.com';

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
              {t('title')}
            </Heading>
            <Text mt={4} color={colors.textColor}>
              {t('subtitle')}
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

                <Button type="submit" variant="primary" width="full" mt={4} disabled={isSubmitting}>
                  {isSubmitting ? t('updatingButton') : t('updateButton')}
                </Button>
              </VStack>
            </form>

            <Box textAlign="center" mt={6}>
              <Link href="/editor" passHref>
                <Button variant="ghost" color={colors.accentColor}>
                  {t('backToEditor')}
                </Button>
              </Link>
            </Box>
          </Box>
        </VStack>
      </Container>
    </BackgroundContainer>
  );
}
