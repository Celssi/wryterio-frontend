'use client';

import { BackgroundContainer } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Container, Field, Flex, Heading, Input, Text, VStack } from '@chakra-ui/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, register, googleLogin, error, clearError, loading } = useAuth();
  const router = useRouter();
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const isDark = colorMode === 'dark';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/');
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    if (!email || !password || !confirmPassword) {
      setErrorMessage('All fields are required');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters');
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
        <Heading>Loading...</Heading>
      </Container>
    );
  }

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
              Create Account
            </Heading>
            <Text mt={4} color={colors.textColor}>
              Join Wryterio to start writing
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

            <form onSubmit={handleRegister}>
              <VStack gap={4}>
                <Field.Root width="100%">
                  <Field.Label color={colors.textColor} fontWeight="medium">
                    Email
                  </Field.Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="youremail@example.com"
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
                    Password
                  </Field.Label>
                  <Input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="********"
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
                    Confirm Password
                  </Field.Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="********"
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
                  {isSubmitting ? 'Creating Account...' : 'Create Account'}
                </Button>
              </VStack>
            </form>

            <Box my={6}>
              <Flex align="center" my={4}>
                <Box flex="1" h="1px" bg={isDark ? 'rgba(255,255,255,0.2)' : 'gray.200'} />
                <Text mx={2} fontSize="sm" color={isDark ? 'gray.400' : 'gray.500'}>
                  OR
                </Text>
                <Box flex="1" h="1px" bg={isDark ? 'rgba(255,255,255,0.2)' : 'gray.200'} />
              </Flex>

              <Button
                onClick={handleGoogleLogin}
                width="full"
                variant="secondary"
                disabled={isSubmitting}
              >
                <Flex align="center" gap={2} justify="center">
                  <FcGoogle size={20} />
                  <Text>{isSubmitting ? 'Connecting...' : 'Continue with Google'}</Text>
                </Flex>
              </Button>
            </Box>

            <Text mt={4} textAlign="center" color={colors.textColor}>
              Already have an account?{' '}
              <Link href="/login" passHref>
                <Box as="span" color={colors.accentColor} _hover={{ textDecoration: 'underline' }}>
                  Login
                </Box>
              </Link>
            </Text>
          </Box>
        </VStack>
      </Container>
    </BackgroundContainer>
  );
}
