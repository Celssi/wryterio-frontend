'use client';

import { Box, Flex, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import Link from 'next/link';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { BackgroundContainer, Button, ContentContainer, Header } from '@/components/common';
import { KeyFeaturesSection } from '@/components/sections';

// Define a single animation to be reused
const fadeInAnimation = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

export default function Home() {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Text color based on theme
  const textColor = isDark ? colors.textColor : 'rgba(40, 70, 100, 0.9)';
  const textShadow = isDark ? '0 2px 4px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)';

  return (
    <BackgroundContainer>
      <ContentContainer>
        {/* Theme toggle button */}
        <Box position="absolute" top="4" right="4" zIndex="5">
          <ColorModeButton
            size="md"
            boxShadow={
              isDark ? '0 2px 10px rgba(0, 0, 0, 0.3)' : '0 2px 10px rgba(100, 150, 200, 0.15)'
            }
          />
        </Box>

        <Header position="relative" width="100%" px={4} pt={6} pb={2} layout="centered" />

        <Flex
          direction="column"
          align="center"
          justify="center"
          textAlign="center"
          width="100%"
          gap={{ base: 6, md: 10 }}
        >
          {/* Main tagline */}
          <Text
            fontSize="2xl"
            maxW="container.md"
            mb={{ base: 4, md: 10 }}
            lineHeight="1.6"
            color={textColor}
            fontWeight="medium"
            textShadow={textShadow}
            animation={`${fadeInAnimation} 1.5s ease-out`}
            letterSpacing="tight"
          >
            A modern writing app for authors that helps you organize and write your books with ease.
          </Text>

          {/* CTA buttons */}
          <Flex
            gap={{ base: 2, md: 8 }}
            mb={10}
            justify="center"
            animation={`${fadeInAnimation} 1.7s ease-out`}
          >
            <Link href="/editor" passHref>
              <Button variant="primary" size="lg">
                Start Writing
              </Button>
            </Link>

            <Link href="/about" passHref>
              <Button variant="secondary" size="lg">
                Learn More
              </Button>
            </Link>
          </Flex>

          {/* Key Features Section */}
          <KeyFeaturesSection />
        </Flex>
      </ContentContainer>
    </BackgroundContainer>
  );
}
