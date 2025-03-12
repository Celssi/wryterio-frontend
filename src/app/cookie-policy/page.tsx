'use client';

import { useColorMode } from '@/components/ui/providers/ColorMode';
import { Box, Button, Container, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

export default function CookiePolicy() {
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
          Cookie Policy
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
            This Cookie Policy explains how we use cookies and similar technologies on our website.
            When you first visit our site, we ask for your consent to use cookies according to this
            policy.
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
            2. What Are Cookies
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            Cookies are small text files that are stored on your device when you visit a website.
            They are widely used to make websites work more efficiently and provide information to
            the website owners.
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
            3. Types of Cookies We Use
          </Heading>
          <VStack align="start" gap={4} pl={0}>
            <Box
              p={4}
              bg={colorMode === 'light' ? 'blue.50' : 'blue.900'}
              borderRadius="md"
              width="100%"
              borderLeft="4px"
              borderColor={colorMode === 'light' ? 'blue.400' : 'blue.500'}
            >
              <Heading
                as="h3"
                size="sm"
                mb={2}
                color={colorMode === 'light' ? 'blue.700' : 'blue.200'}
                fontWeight="semibold"
              >
                3.1 Essential Cookies
              </Heading>
              <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
                These cookies are necessary for the website to function properly. They enable basic
                functions like page navigation and access to secure areas of the website.
              </Text>
            </Box>

            <Box
              p={4}
              bg={colorMode === 'light' ? 'blue.50' : 'blue.900'}
              borderRadius="md"
              width="100%"
              borderLeft="4px"
              borderColor={colorMode === 'light' ? 'blue.400' : 'blue.500'}
            >
              <Heading
                as="h3"
                size="sm"
                mb={2}
                color={colorMode === 'light' ? 'blue.700' : 'blue.200'}
                fontWeight="semibold"
              >
                3.2 Analytics Cookies
              </Heading>
              <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
                We use Google Analytics to collect anonymous information about how visitors use our
                website. These cookies help us understand visitor patterns, which pages are popular,
                and how visitors move around the site.
              </Text>
            </Box>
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
            4. Google Analytics
          </Heading>
          <Text mb={3} color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            Our website uses Google Analytics, a web analytics service provided by Google, Inc.
            Google Analytics uses cookies to help us analyze how users use our site.
          </Text>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            The information generated by the cookie about your use of our website (including your IP
            address) will be transmitted to and stored by Google on servers in the United States.
            Google will use this information for the purpose of evaluating your use of the website,
            compiling reports on website activity, and providing other services relating to website
            activity and internet usage.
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
            5. Managing Cookies
          </Heading>
          <Text mb={3} color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            You can control and/or delete cookies as you wish. You can delete all cookies that are
            already on your device and you can set most browsers to prevent them from being placed.
            However, if you do this, you may have to manually adjust some preferences every time you
            visit our site, and some services and functionalities may not work.
          </Text>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            You can manage your cookie preferences through the consent popup that appears when you
            first visit our site. You can also change your cookie preferences at any time by
            clearing your browser cookies and revisiting our site.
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
            6. Changes to This Policy
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            We may update our Cookie Policy from time to time. We will notify you of any changes by
            posting the new Cookie Policy on this page.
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
          <Text mb={3} color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            If you have any questions about our Cookie Policy, please contact us.
          </Text>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            For more information about how we protect your data, please see our{' '}
            <Link
              href="/privacy-policy"
              style={{
                color: colorMode === 'dark' ? '#90cdf4' : '#3182ce',
                textDecoration: 'underline',
              }}
            >
              Privacy Policy
            </Link>
            .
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
