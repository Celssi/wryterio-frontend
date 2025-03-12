'use client';

import { useColorMode } from '@/components/ui/providers/ColorMode';
import { Box, Button, Container, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';
import { useLocalization } from '@/hooks/useLocalization';

export default function CookiePolicy() {
  const { colorMode } = useColorMode();
  const { t } = useLocalization();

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
              {t('policyPages.common.returnToHome')}{' '}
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
          {t('policyPages.cookie.title')}
        </Heading>

        <Text mb={6} color={colorMode === 'light' ? 'gray.500' : 'gray.400'} fontSize="sm">
          {t('policyPages.common.lastUpdated')}: {new Date().toLocaleDateString()}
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
            {t('policyPages.cookie.introduction.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.introduction.content')}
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
            {t('policyPages.cookie.whatAreCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.whatAreCookies.content')}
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
            {t('policyPages.cookie.typeOfCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.typeOfCookies.content')}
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
            {t('policyPages.cookie.essentialCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.essentialCookies.content')}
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
            {t('policyPages.cookie.performanceCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.performanceCookies.content')}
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
            {t('policyPages.cookie.functionalityCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.functionalityCookies.content')}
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
            {t('policyPages.cookie.targetingCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.targetingCookies.content')}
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
            {t('policyPages.cookie.managingCookies.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.managingCookies.content')}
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
            {t('policyPages.cookie.changes.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.changes.content')}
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
            {t('policyPages.cookie.contact.heading')}
          </Heading>
          <Text color={colorMode === 'light' ? 'gray.700' : 'gray.300'}>
            {t('policyPages.cookie.contact.content')}
          </Text>
        </Box>
      </Container>
    </Box>
  );
}
