'use client';

import { useColorMode, useThemeValues } from '@/components';
import { KeyFeaturesSection } from '@/components/features';
import { Button } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { Box, Flex, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import Link from 'next/link';

const fadeInAnimation = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

export default function HomeContent() {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();
  const isDark = colorMode === 'dark';

  return (
    <PageContainer title={t('app.name')} subtitle={t('home.tagline')}>
      <Flex
        direction="column"
        align="center"
        justify="center"
        textAlign="center"
        width="100%"
        gap={{ base: 6, md: 10 }}
      >
        {/* CTA buttons */}
        <Flex
          gap={{ base: 2, md: 8 }}
          mb={10}
          m={4}
          justify="center"
          animation={`${fadeInAnimation} 1.6s ease-out`}
          direction={{ base: 'column', md: 'row' }}
        >
          <Link href="/editor">
            <Button as="span" variant="primary" size="lg" w="100%" display="block" cursor="pointer">
              {t('home.startWriting')}
            </Button>
          </Link>

          <Link href="/about">
            <Button as="span" variant="outline" size="lg" w="100%" display="block" cursor="pointer">
              {t('home.learnMore')}
            </Button>
          </Link>
        </Flex>

        {/* Key Features Section */}
        <KeyFeaturesSection />

        {/* Pricing section */}
        <Section accentColor={colors.accentColor}>
          <Text
            fontSize="2xl"
            fontWeight="bold"
            color={colors.accentColor}
            mb={6}
            textAlign="center"
            pb={2}
            display="inline-block"
          >
            {t('pricing.page.title')}
          </Text>

          <Flex
            direction={{ base: 'column', md: 'row' }}
            gap={8}
            justify="center"
            align="stretch"
            width="100%"
          >
            <Flex
              direction="column"
              align="center"
              p={6}
              borderRadius="xl"
              borderWidth="1px"
              borderColor={colors.borderColor}
              bg={colors.contentBgColor}
              boxShadow={isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.1)'}
              flex="1"
              maxW={{ base: 'full', md: '300px' }}
              position="relative"
              transform="scale(0.95)"
              transition="transform 0.3s ease"
            >
              <Text fontWeight="bold" fontSize="xl" mb={2} color={colors.textColor}>
                {t('pricing.plans.free.title')}
              </Text>
              <Text fontSize="3xl" fontWeight="bold" color={colors.textColor} mb={1}>
                €0
              </Text>
              <Text fontSize="sm" color={colors.textColor} mb={6} fontWeight="medium">
                {t('pricing.plans.perMonth')}
              </Text>

              <Flex align="center" mb={3}>
                <Text fontSize="md" color={colors.textColor}>
                  {t('pricing.plans.free.oneBook')}
                </Text>
              </Flex>
              <Flex align="center" mb={3}>
                <Text fontSize="md" color={colors.textColor}>
                  {t('pricing.plans.free.threeChapters')}
                </Text>
              </Flex>

              <Link
                href="/register"
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: '20px',
                  minHeight: '48px',
                }}
              >
                <Button
                  as="span"
                  variant="outline"
                  size="md"
                  width="full"
                  mt={4}
                  display="block"
                  cursor="pointer"
                >
                  {t('pricing.page.signUpFree')}
                </Button>
              </Link>
            </Flex>

            <Flex
              direction="column"
              align="center"
              p={6}
              borderRadius="xl"
              borderWidth="2px"
              borderColor={colors.accentColor}
              bg={colors.contentBgColor}
              boxShadow={
                isDark ? '0 6px 18px rgba(0, 0, 0, 0.4)' : '0 8px 24px rgba(66, 153, 225, 0.15)'
              }
              flex="1"
              maxW={{ base: 'full', md: '300px' }}
              transform="scale(1)"
              zIndex="1"
              position="relative"
            >
              <Box
                position="absolute"
                top="-12px"
                left="50%"
                transform="translateX(-50%)"
                bg={colors.accentColor}
                px={3}
                py={1}
                borderRadius="md"
              >
                <Text fontSize="xs" fontWeight="bold" color="white">
                  {t('pricing.plans.recommended')}
                </Text>
              </Box>

              <Text fontWeight="bold" fontSize="xl" mb={2} color={colors.textColor} mt={3}>
                {t('pricing.plans.premium.title')}
              </Text>
              <Text fontSize="3xl" fontWeight="bold" color={colors.accentColor} mb={1}>
                €5
              </Text>
              <Text fontSize="sm" color={colors.textColor} mb={1} fontWeight="medium">
                {t('pricing.plans.perMonth')}
              </Text>
              <Text fontSize="xs" color={colors.textColor} opacity={0.7} mb={6}>
                {t('pricing.taxDisclaimer')}
              </Text>

              <Flex align="center" mb={3}>
                <Text fontSize="md" color={colors.textColor} fontWeight="medium">
                  {t('pricing.plans.premium.unlimitedBooks')}
                </Text>
              </Flex>
              <Flex align="center" mb={3}>
                <Text fontSize="md" color={colors.textColor} fontWeight="medium">
                  {t('pricing.plans.premium.unlimitedChapters')}
                </Text>
              </Flex>

              <Link
                href="/pricing"
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: '20px',
                  minHeight: '48px',
                }}
              >
                <Button
                  as="span"
                  variant="primary"
                  size="md"
                  width="full"
                  mt={4}
                  display="block"
                  cursor="pointer"
                >
                  {t('pricing.page.subscribeNow')}
                </Button>
              </Link>
            </Flex>
          </Flex>
        </Section>
      </Flex>
    </PageContainer>
  );
}
