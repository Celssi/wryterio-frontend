'use client';

import { Box, Flex, Text, Grid, useBreakpointValue } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import Link from 'next/link';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { BookOpen, PenLine, Sun } from 'lucide-react';
import { FeatureCard } from '@/components/ui/FeatureCard';
import {
  BackgroundContainer,
  Button,
  ContentContainer,
  Header,
  SectionHeading,
} from '@/components/common';
import { FeatureBox } from '@/components/ui/FeatureBox';
import { KeyFeaturesSection } from '@/components/sections';

export default function Home() {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const columnCount = useBreakpointValue({ base: 1, md: 1, lg: 3 });

  // Define animations
  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  return (
    <BackgroundContainer>
      <ContentContainer>
      <Box 
          position="absolute" 
          top="4" 
          right="4"
          zIndex="5"
        >
          <ColorModeButton 
            size="md"
            boxShadow={colorMode === 'dark' ? 
              '0 2px 10px rgba(0, 0, 0, 0.3)' : 
              '0 2px 10px rgba(100, 150, 200, 0.15)'}
          />
        </Box>
        
        <Header 
          position="relative" 
          width="100%"
          px={4}
          pt={6}
          pb={2}
          layout="centered"
        />

        <Flex
          direction="column"
          align="center"
          justify="center"
          textAlign="center"
          width="100%"
          gap={{ base: 6, md: 10 }}
        >
          <Text
            fontSize="2xl"
            maxW="container.md"
            mb={{ base: 4, md: 10 }}
            lineHeight="1.6"
            color={colorMode === 'dark' ? colors.textColor : 'rgba(40, 70, 100, 0.9)'}
            fontWeight="medium"
            textShadow={
              colorMode === 'dark' ? '0 2px 4px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)'
            }
            animation={`${fadeIn} 1.5s ease-out`}
            letterSpacing="tight"
          >
            A modern writing app for authors that helps you organize and write your books with ease.
          </Text>

          <Flex gap={{ base: 2, md: 8 }} mb={10} justify="center" animation={`${fadeIn} 1.7s ease-out`}>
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
