'use client';

import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { Button } from '@/components/ui/buttons';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { SectionHeading } from '@/components/ui/typography/SectionHeading';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import Link from 'next/link';
import React from 'react';

export default function Changelog() {
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  const formattedDate = new Date().toLocaleDateString();

  return (
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="960px" mx="auto" px={4} pb={20}>
          <Box textAlign="center" mb={12} mt={10}>
            <Header
              layout="centered"
              title={t('changelog.title')}
              subtitle={`${t('changelog.lastUpdated')}: ${formattedDate}`}
              titleLink="/"
            />
          </Box>

          {/* Version 0.3.0 */}
          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={10}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.accentColor}
            transform="translateY(0)"
            transition="transform 0.3s ease"
            _hover={{ transform: 'translateY(-5px)' }}
          >
            <SectionHeading color={colors.accentColor} textAlign="center">
              {t('changelog.version')} 0.3.0 - 20.3.2025
            </SectionHeading>

            <Box mt={8}>
              <Heading
                as="h3"
                size="md"
                mb={4}
                color={colors.headingColor}
                fontWeight="semibold"
                borderBottom="2px solid"
                borderColor={colorMode === 'light' ? 'green.100' : 'green.900'}
                pb={2}
                display="inline-block"
              >
                {t('changelog.added')}
              </Heading>
              <Box
                as="ul"
                mb={6}
                pl={6}
                listStyleType="disc"
                listStylePosition="outside"
                ml={4}
                p={2}
              >
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v030.added.bookMetadataTab')}
                </Box>
              </Box>

              <Heading
                as="h3"
                size="md"
                mb={4}
                color={colors.headingColor}
                fontWeight="semibold"
                borderBottom="2px solid"
                borderColor={colorMode === 'light' ? 'blue.100' : 'blue.900'}
                pb={2}
                display="inline-block"
              >
                {t('changelog.improved')}
              </Heading>
              <Box
                as="ul"
                mb={4}
                pl={6}
                listStyleType="disc"
                listStylePosition="outside"
                ml={4}
                p={2}
              >
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v030.improved.bookManagement')}
                </Box>
              </Box>
            </Box>
          </Box>

          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={10}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.accentColor}
            transform="translateY(0)"
            transition="transform 0.3s ease"
            _hover={{ transform: 'translateY(-5px)' }}
          >
            <SectionHeading color={colors.accentColor} textAlign="center">
              {t('changelog.version')} 0.2.0 - 15.3.2025
            </SectionHeading>

            <Box mt={8}>
              <Heading
                as="h3"
                size="md"
                mb={4}
                color={colors.headingColor}
                fontWeight="semibold"
                borderBottom="2px solid"
                borderColor={colorMode === 'light' ? 'green.100' : 'green.900'}
                pb={2}
                display="inline-block"
              >
                {t('changelog.added')}
              </Heading>
              <Box
                as="ul"
                mb={6}
                pl={6}
                listStyleType="disc"
                listStylePosition="outside"
                ml={4}
                p={2}
              >
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v020.added.subchapters')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v020.added.richText')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v020.added.dragDrop')}
                </Box>
              </Box>

              <Heading
                as="h3"
                size="md"
                mb={4}
                color={colors.headingColor}
                fontWeight="semibold"
                borderBottom="2px solid"
                borderColor={colorMode === 'light' ? 'blue.100' : 'blue.900'}
                pb={2}
                display="inline-block"
              >
                {t('changelog.changed')}
              </Heading>
              <Box
                as="ul"
                mb={4}
                pl={6}
                listStyleType="disc"
                listStylePosition="outside"
                ml={4}
                p={2}
              >
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v020.changed.ui')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v020.changed.performance')}
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Version 0.1.0 */}
          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={10}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.secondaryAccent}
            transform="translateY(0)"
            transition="transform 0.3s ease"
            _hover={{ transform: 'translateY(-5px)' }}
          >
            <SectionHeading color={colors.secondaryAccent} textAlign="center">
              {t('changelog.version')} 0.1.0 - 01.02.2025
            </SectionHeading>

            <Box mt={8}>
              <Heading
                as="h3"
                size="md"
                mb={4}
                color={colors.headingColor}
                fontWeight="semibold"
                borderBottom="2px solid"
                borderColor={colorMode === 'light' ? 'green.100' : 'green.900'}
                pb={2}
                display="inline-block"
              >
                {t('changelog.added')}
              </Heading>
              <Box
                as="ul"
                mb={4}
                pl={6}
                listStyleType="disc"
                listStylePosition="outside"
                ml={4}
                p={2}
              >
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v010.added.initialRelease')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v010.added.bookChapter')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v010.added.darkMode')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v010.added.textEditor')}
                </Box>
                <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v010.added.authentication')}
                </Box>
                <Box as="li" color={colors.textColor} mb={0} fontSize="md" lineHeight="tall" pl={2}>
                  {t('changelog.v010.added.languages')}
                </Box>
              </Box>
            </Box>
          </Box>

          <Box mt={12} mb={6} textAlign="center">
            <Text fontSize="lg" lineHeight="tall" color={colors.textColor} maxW="768px">
              {t('changelog.stayTuned')}
            </Text>
          </Box>

          <Flex
            gap={{ base: 2, md: 8 }}
            justify="center"
            flexDirection={{ base: 'column', md: 'row' }}
            mt={8}
          >
            <Link href="/editor" passHref>
              <Button variant="primary" size="lg" w="100%">
                {t('about.startWriting')}
              </Button>
            </Link>

            <Link href="/" passHref>
              <Button variant="secondary" size="lg" w="100%">
                {t('about.backToHome')}
              </Button>
            </Link>
          </Flex>
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
}
