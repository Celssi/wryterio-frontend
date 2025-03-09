'use client';

import { Box, Button, Container, Flex, Heading, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import Link from 'next/link';
import { ColorModeButton, useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { BookOpen, PenLine, Sun } from 'lucide-react';
import { FeatureCard } from '@/components/ui/FeatureCard';

export default function Home() {
  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();

  // Adjust opacity based on theme
  const videoOpacity = colorMode === 'dark' ? 0.15 : 0.45;

  // Define animations
  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  // Enhanced shimmer animation for light mode
  const shimmer = keyframes`
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  `;

  return (
    <Box
      bg={colors.bgColor}
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      backgroundImage={elementStyles.backgroundGradient}
      position="relative"
      overflow="hidden"
    >
      {/* Background video with blur effect */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          filter:
            colorMode === 'dark'
              ? 'blur(10px) brightness(0.9)'
              : 'blur(7px) brightness(1.05) contrast(1.05) saturate(1.1)',
          transform: 'scale(1.1)', // To avoid blur edges
          opacity: videoOpacity, // Dynamic opacity based on theme
        }}
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>

      {/* Gradient overlay for better contrast */}
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        bottom="0"
        zIndex="1"
        pointerEvents="none"
        bg={
          colorMode === 'dark'
            ? `linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(10,10,20,0.75) 100%)`
            : `linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(240,245,255,0.4) 50%, rgba(230,240,255,0.5) 100%)`
        }
      />

      {/* Subtle shimmer effect for light mode */}
      {colorMode !== 'dark' && (
        <Box
          position="absolute"
          top="0"
          left="0"
          right="0"
          bottom="0"
          zIndex="1"
          pointerEvents="none"
          opacity="0.2"
          backgroundImage="linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%)"
          backgroundSize="1000px 100%"
          animation={`${shimmer} 8s linear infinite`}
        />
      )}

      {/* Decorative elements */}
      <Box {...elementStyles.accentGlow} zIndex="2" />
      <Box {...elementStyles.secondaryGlow} zIndex="2" />

      {/* Content container, positioned above video */}
      <Container
        maxW="container.xl"
        py={20}
        centerContent
        position="relative"
        zIndex="3"
        backdropFilter={colorMode === 'dark' ? 'blur(4px)' : 'blur(5px)'}
        borderRadius="xl"
        px={{ base: 6, md: 12 }}
        boxShadow={
          colorMode === 'dark'
            ? '0 4px 30px rgba(0, 0, 0, 0.2)'
            : '0 10px 50px rgba(100, 150, 200, 0.08), 0 2px 10px rgba(100, 150, 200, 0.1)'
        }
        bg={colorMode === 'dark' ? 'rgba(10, 10, 20, 0.15)' : 'rgba(255, 255, 255, 0.25)'}
        border="1px solid"
        borderColor={colorMode === 'dark' ? 'rgba(60, 60, 100, 0.1)' : 'rgba(255, 255, 255, 0.5)'}
      >
        {/* Color Mode Toggle */}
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

        <Flex
          direction="column"
          align="center"
          justify="center"
          textAlign="center"
          width="100%"
          gap={10}
        >
          <Box
            position="relative"
            mb={8}
            animation={`${fadeIn} 1.2s ease-out`}
            maxW="container.md"
            w="full"
          >
            <Heading
              as="h1"
              size={{ base: '3xl', md: '4xl' }}
              mb={3}
              fontWeight="extrabold"
              letterSpacing="tight"
              textShadow={
                colorMode === 'dark'
                  ? '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)'
                  : '0 0 25px rgba(100, 180, 255, 0.3)'
              }
              color={colorMode === 'dark' ? 'white' : 'rgba(30, 60, 110, 0.9)'}
              position="relative"
              _after={{
                content: '""',
                position: 'absolute',
                bottom: '-8px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '80px',
                height: '4px',
                borderRadius: 'full',
                bg: colorMode === 'dark' ? colors.accentColor : 'rgba(70, 160, 200, 0.8)',
                boxShadow: colorMode === 'dark' ? 'none' : '0 0 10px rgba(70, 160, 200, 0.4)',
              }}
            >
              Wryterio
            </Heading>
            <Text
              fontSize="lg"
              color={colorMode === 'dark' ? 'gray.200' : 'rgba(50, 80, 110, 0.85)'}
              fontStyle="italic"
              textShadow={
                colorMode === 'dark' ? '0 2px 5px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.15)'
              }
              mt={4}
              fontWeight={colorMode === 'dark' ? 'normal' : 'medium'}
            >
              Let your words flow
            </Text>
          </Box>

          <Text
            fontSize="2xl"
            maxW="container.md"
            mb={10}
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

          <Flex gap={8} justify="center" animation={`${fadeIn} 1.7s ease-out`}>
            <Link href="/editor" passHref>
              <Button
                size="lg"
                py={7}
                px={10}
                fontSize="lg"
                fontWeight="medium"
                borderRadius="md"
                borderWidth="2px"
                borderColor={colors.primaryButtonBorder}
                bg={colorMode === 'dark' ? colors.primaryButtonBg : 'rgba(40, 180, 170, 0.95)'}
                color={colorMode === 'dark' ? colors.headingColor : 'white'}
                _hover={{
                  transform: animations.buttonHover.transform,
                  boxShadow:
                    colorMode === 'dark'
                      ? elementStyles.buttonShadow
                      : '0 5px 15px rgba(0, 180, 160, 0.3)',
                  bg: colorMode === 'dark' ? colors.primaryButtonHoverBg : 'rgba(30, 190, 180, 1)',
                  borderColor: colors.primaryButtonHoverBorder,
                }}
                transition={animations.buttonHover.transition}
                boxShadow={
                  colorMode === 'dark'
                    ? elementStyles.boxShadowLg
                    : '0 4px 12px rgba(0, 180, 160, 0.2)'
                }
              >
                Start Writing
              </Button>
            </Link>

            <Link href="/about" passHref>
              <Button
                size="lg"
                variant="outline"
                py={7}
                px={10}
                fontSize="lg"
                fontWeight="medium"
                borderRadius="md"
                borderWidth="2px"
                borderColor={
                  colorMode === 'dark' ? colors.secondaryAccent : 'rgba(100, 180, 230, 0.8)'
                }
                color={colorMode === 'dark' ? colors.secondaryAccent : 'rgba(50, 120, 180, 0.9)'}
                _hover={{
                  transform: animations.buttonHover.transform,
                  boxShadow:
                    colorMode === 'dark'
                      ? elementStyles.buttonShadow
                      : '0 5px 15px rgba(100, 180, 230, 0.2)',
                  borderColor:
                    colorMode === 'dark' ? colors.secondaryAccentHover : 'rgba(80, 160, 220, 0.9)',
                  color:
                    colorMode === 'dark' ? colors.secondaryAccentHover : 'rgba(40, 110, 170, 1)',
                }}
                transition={animations.buttonHover.transition}
                boxShadow={
                  colorMode === 'dark'
                    ? elementStyles.boxShadowMd
                    : '0 4px 12px rgba(100, 180, 230, 0.15)'
                }
                backdropFilter="blur(5px)"
                bg={colorMode === 'dark' ? 'transparent' : 'rgba(255, 255, 255, 0.3)'}
              >
                Learn More
              </Button>
            </Link>
          </Flex>

          <Box mt={24} mb={10} w="full" animation={`${fadeIn} 2s ease-out`}>
            <Heading
              as="h2"
              size="xl"
              mb={16}
              textAlign="center"
              color={colorMode === 'dark' ? colors.headingColor : 'rgba(30, 60, 110, 0.9)'}
              textShadow={
                colorMode === 'dark' ? '0 2px 4px rgba(0,0,0,0.3)' : '0 1px 2px rgba(0,0,0,0.1)'
              }
              position="relative"
              _after={{
                content: '""',
                display: 'block',
                width: '60px',
                height: '4px',
                borderRadius: 'full',
                bg: colorMode === 'dark' ? colors.accentColor : 'rgba(70, 160, 200, 0.8)',
                mx: 'auto',
                mt: '2',
                boxShadow: colorMode === 'dark' ? 'none' : '0 0 10px rgba(70, 160, 200, 0.4)',
              }}
            >
              Key Features
            </Heading>

            <Flex gap={10} justify="center" wrap="wrap" width="100%">
              <FeatureCard
                title="Chapter Management"
                description="Organize your book into chapters and easily navigate between them."
                iconBg={colors.accentColor}
                icon={<BookOpen size={24} />}
              />
              <FeatureCard
                title="Distraction-Free Writing"
                description="Focus on your writing with a clean, minimalist interface."
                iconBg={colors.secondaryAccent}
                icon={<PenLine size={24} />}
              />
              <FeatureCard
                title="Dark & Light Mode"
                description="Write comfortably day or night with theme support."
                iconBg={colors.accentColor}
                icon={<Sun size={24} />}
              />
            </Flex>
          </Box>
        </Flex>
      </Container>
    </Box>
  );
}
