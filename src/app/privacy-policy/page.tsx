'use client';

import { useColorMode } from '@/components/ui/providers/ColorMode';
import { Box, Button, Container, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

export default function PrivacyPolicy() {
  const { colorMode } = useColorMode();

  return (
    <Box
      width="100%"
      minHeight="100vh"
      pt={6}
      pb={16}
      bg={colorMode === 'light' ? 'gray.50' : 'gray.900'}
    >
      <Container
        maxW="container.lg"
        bg={colorMode === 'light' ? 'white' : 'gray.800'}
        p={8}
        borderRadius="md"
        boxShadow="sm"
        margin="0 auto"
      >
        <Flex justifyContent="space-between" mb={6} align="center">
          <Link href="/">
            <Button
              colorScheme="blue"
              size="md"
              borderRadius="md"
              fontWeight="medium"
              boxShadow="sm"
              _hover={{
                transform: 'translateY(-1px)',
                boxShadow: 'md',
              }}
              transition="all 0.2s"
              px={5}
            >
              Return to Home{' '}
              <Box as="span" ml={1} display="inline-block">
                →
              </Box>
            </Button>
          </Link>
        </Flex>

        <Heading
          as="h1"
          mb={2}
          fontSize="3xl"
          color={colorMode === 'light' ? 'gray.800' : 'white'}
          fontWeight="bold"
        >
          Privacy Policy
        </Heading>

        <Text mb={6} color={colorMode === 'light' ? 'gray.500' : 'gray.400'} fontSize="sm">
          Last updated: {new Date().toLocaleDateString()}
        </Text>

        <Box
          height="1px"
          width="100%"
          mb={6}
          bg={colorMode === 'light' ? 'gray.200' : 'gray.700'}
        />

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            1. Introduction
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            This Privacy Policy explains how we collect, use, store, and protect your personal
            information when you use our website. We respect your privacy and are committed to
            protecting your personal data.
          </Text>
        </Box>

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            2. Information We Collect
          </Heading>
          <Text mb={3} color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            We may collect the following types of information:
          </Text>
          <VStack
            align="start"
            gap={2}
            mb={3}
            pl={4}
            borderLeft="2px"
            borderColor={colorMode === 'light' ? 'blue.100' : 'blue.800'}
          >
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • Usage data (pages visited, time spent, etc.)
            </Text>
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • Device information (browser type, operating system, etc.)
            </Text>
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • IP address and approximate location
            </Text>
          </VStack>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            This information is collected using cookies and similar tracking technologies, as
            explained in our{' '}
            <Link
              href="/cookie-policy"
              style={{
                color: colorMode === 'dark' ? '#90cdf4' : '#3182ce',
                textDecoration: 'underline',
              }}
            >
              Cookie Policy
            </Link>
            .
          </Text>
        </Box>

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            3. How We Use Your Information
          </Heading>
          <Text mb={3} color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            We use the collected information for the following purposes:
          </Text>
          <VStack
            align="start"
            gap={2}
            pl={4}
            borderLeft="2px"
            borderColor={colorMode === 'light' ? 'blue.100' : 'blue.800'}
          >
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • To analyze website usage and improve our services
            </Text>
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • To personalize user experience
            </Text>
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • To maintain and monitor the performance of our website
            </Text>
          </VStack>
        </Box>

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            4. Analytics
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            We use Google Analytics to help us understand how our users interact with the website.
            Google Analytics uses cookies to collect information about your use of our website. You
            can learn more about how Google uses your data at{' '}
            <Link
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: colorMode === 'dark' ? '#90cdf4' : '#3182ce',
                textDecoration: 'underline',
              }}
            >
              Google&apos;s Privacy & Terms
            </Link>
            .
          </Text>
        </Box>

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            5. Your Choices
          </Heading>
          <Text mb={3} color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            You can control your privacy preferences by:
          </Text>
          <VStack
            align="start"
            gap={2}
            pl={4}
            borderLeft="2px"
            borderColor={colorMode === 'light' ? 'blue.100' : 'blue.800'}
          >
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • Adjusting your cookie settings through our consent manager
            </Text>
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • Using your browser&apos;s privacy controls to block cookies
            </Text>
            <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
              • Opting out of Google Analytics by installing the{' '}
              <Link
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: colorMode === 'dark' ? '#90cdf4' : '#3182ce',
                  textDecoration: 'underline',
                }}
              >
                Google Analytics Opt-out Browser Add-on
              </Link>
            </Text>
          </VStack>
        </Box>

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            6. Updates to This Policy
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            We may update this Privacy Policy from time to time. We will notify you of any changes
            by posting the new Privacy Policy on this page.
          </Text>
        </Box>

        <Box mb={8}>
          <Heading
            as="h2"
            size="md"
            mb={3}
            color={colorMode === 'light' ? 'gray.700' : 'gray.100'}
            fontWeight="semibold"
          >
            7. Contact Us
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            If you have any questions about this Privacy Policy, please contact us.
          </Text>
        </Box>

        <Box
          height="1px"
          width="100%"
          mt={10}
          mb={8}
          bg={colorMode === 'light' ? 'gray.200' : 'gray.700'}
        />
      </Container>
    </Box>
  );
}
