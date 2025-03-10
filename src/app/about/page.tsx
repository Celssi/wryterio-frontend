'use client';

import { Box, Flex, SimpleGrid, Text, useBreakpointValue } from '@chakra-ui/react';
import Link from 'next/link';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { FutureFeature } from '@/components/ui/FutureFeature';
import {
  BackgroundContainer,
  Button,
  ContentContainer,
  Header,
  SectionHeading,
} from '@/components/common';
import { KeyFeaturesSection } from '@/components/sections';

export default function AboutPage() {
  const futureFeatureColumns = useBreakpointValue({ base: 1, sm: 2, md: 3 });
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();

  return (
    <BackgroundContainer>
      <ContentContainer>
        <Box position="absolute" top="4" right="4" zIndex="5">
          <ColorModeButton
            size="md"
            boxShadow={
              colorMode === 'dark'
                ? '0 2px 10px rgba(0, 0, 0, 0.3)'
                : '0 2px 10px rgba(100, 150, 200, 0.15)'
            }
          />
        </Box>

        {/* Header Section */}
        <Header
          layout="centered"
          title="About Wryterio"
          subtitle="A modern writing application designed for authors who want to focus on what matters most - their words."
          titleLink="/about"
          mb={16}
        />

        {/* Mission Section */}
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
        >
          <SectionHeading color={colors.accentColor} textAlign="center">
            Our Mission
          </SectionHeading>
          <Text
            fontSize="lg"
            lineHeight="tall"
            color={colors.textColor}
            textAlign="center"
            maxW="container.md"
            mx="auto"
          >
            Wryterio was created with a simple goal: to provide writers with a distraction-free
            environment where they can focus on what matters most - writing their story. We believe
            that the writing process should be simple, intuitive, and enjoyable.
          </Text>
        </Box>

        {/* Key Features Section */}
        <KeyFeaturesSection />

        {/* Future Plans Section */}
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
        >
          <SectionHeading color={colors.secondaryAccent} textAlign="center">
            Future Plans
          </SectionHeading>
          <Text
            fontSize="lg"
            mb={10}
            color={colors.textColor}
            textAlign="center"
            maxW="container.md"
            mx="auto"
          >
            Wryterio is constantly evolving. We plan to add more features in the future, including:
          </Text>

          <SimpleGrid
            columns={futureFeatureColumns}
            gap={6}
            mt={8}
            width="100%"
            justifyItems="center"
          >
            <FutureFeature icon="cloud">Cloud saving and synchronization</FutureFeature>
            <FutureFeature icon="file">Export to multiple formats (PDF, EPUB)</FutureFeature>
            <FutureFeature icon="settings">Advanced formatting options</FutureFeature>
            <FutureFeature icon="chart">Word count goals and statistics</FutureFeature>
            <FutureFeature icon="users">Collaboration features</FutureFeature>
          </SimpleGrid>
        </Box>

        {/* Action Buttons */}
        <Flex gap={{ base: 2, md: 8 }} justify="center">
          <Link href="/editor" passHref>
            <Button variant="primary" size="lg">
              Start Writing
            </Button>
          </Link>

          <Link href="/" passHref>
            <Button variant="secondary" size="lg">
              Back to Home
            </Button>
          </Link>
        </Flex>
      </ContentContainer>
    </BackgroundContainer>
  );
}
