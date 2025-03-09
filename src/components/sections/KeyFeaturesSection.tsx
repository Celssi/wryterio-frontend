'use client';

import React from 'react';
import { Box, Grid, useBreakpointValue, Flex } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { SectionHeading } from '@/components/common';
import { FeatureBox } from '@/components/ui/FeatureBox';
import { useThemeValues } from '@/components/ui/color-mode';

export function KeyFeaturesSection() {
  const columnCount = useBreakpointValue({ base: 1, md: 1, lg: 3 });
  const { colors, elementStyles } = useThemeValues();

  // Define animations
  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  const featureBoxDelay = (index: number) => `${0.2 + index * 0.15}s`;

  return (
    <Box 
      mb={12} 
      width="100%" 
      position="relative"
      py={12}
    >
      {/* Decorative background elements */}
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        height="50%"
        bgGradient={`radial-gradient(circle at 80% 20%, ${colors.secondaryAccent}05, transparent 60%)`}
        zIndex={0}
        pointerEvents="none"
      />
      
      {/* Top and bottom accent lines */}
      <Box
        position="absolute"
        top="0"
        left="50%"
        width="200px"
        height="2px"
        bg={colors.secondaryAccent}
        opacity={0.2}
        transform="translateX(-50%)"
        zIndex={0}
      />
      <Box
        position="absolute"
        bottom="0"
        left="50%"
        width="200px"
        height="2px"
        bg={colors.secondaryAccent}
        opacity={0.2}
        transform="translateX(-50%)"
        zIndex={0}
      />
      
      <Flex
        direction="column"
        align="center"
        position="relative"
        zIndex={1}
      >
        <SectionHeading
          color={colors.secondaryAccent}
          textAlign="center"
          withDecoration={false}
          fontSize={{ base: "2xl", md: "2xl" }}
          fontWeight="bold"
          mb={8}
        >
          Key Features
        </SectionHeading>
        
        <Grid 
          templateColumns={`repeat(${columnCount}, 1fr)`} 
          gap={{ base: 6, md: 10 }} 
          maxW="container.lg"
          width="100%"
        >
          {[
            {
              title: "Chapter Management",
              description: "Organize your book into chapters and easily navigate between them. Wryterio helps you keep your writing structured and organized, making it easier to manage large writing projects.",
              iconName: "BookIcon",
              index: 0
            },
            {
              title: "Distraction-Free Writing",
              description: "Our clean, minimalist interface helps you focus on your writing without unnecessary distractions. The simple design puts your content front and center.",
              iconName: "EditorIcon",
              index: 1
            },
            {
              title: "Dark & Light Mode",
              description: "Write comfortably day or night with theme support. Choose the visual theme that works best for your environment and preferences.",
              iconName: "MoonIcon",
              index: 2
            }
          ].map((feature, index) => (
            <Box 
              key={feature.title}
              animation={`${fadeIn} 0.8s ease-out forwards`}
              animationDelay={featureBoxDelay(index)}
              opacity="0"
            >
              <FeatureBox
                title={feature.title}
                description={feature.description}
                iconName={feature.iconName}
              />
            </Box>
          ))}
        </Grid>
      </Flex>
    </Box>
  );
} 