"use client";

import {Box, Button, Container, Flex, Grid, Heading, SimpleGrid, Text, useBreakpointValue} from '@chakra-ui/react';
import Link from 'next/link';
import {useThemeValues, useColorMode, ColorModeButton} from '@/components/ui/color-mode';
import {FeatureBox} from '@/components/ui/FeatureBox';
import {FutureFeature} from '@/components/ui/FutureFeature';

export default function AboutPage() {
  const columnCount = useBreakpointValue({ base: 1, md: 1, lg: 3 });
  const futureFeatureColumns = useBreakpointValue({ base: 1, sm: 2, md: 3 });
  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();

  return (
    <Box 
      bg={colors.bgColor} 
      minH="100vh" 
      maxW="1200px"
      display="flex"
      margin="0 auto"
      alignItems="center" 
      justifyContent="center"
      backgroundImage={elementStyles.backgroundGradient}
    >
      {/* Decorative elements */}
      <Box {...elementStyles.accentGlow} />
      <Box {...elementStyles.secondaryGlow} />
      <Container maxW="container.lg" py={20} px={{ base: 6, md: 4 }} centerContent position="relative">
        {/* Color Mode Toggle */}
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

        {/* Header Section */}
        <Box 
          textAlign="center" 
          mb={16} 
          width="100%" 
          px={4}
          position="relative"
        >
          <Heading 
              as="h1" 
              size={{ base: '3xl', md: '4xl' }}
              mb={3}
              fontWeight="extrabold"
              letterSpacing="tight"
              textShadow={colorMode === 'dark' ? 
                '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)' : 
                '0 0 25px rgba(100, 180, 255, 0.3)'}
              color={colorMode === 'dark' ? 
                'white' : 
                'rgba(30, 60, 110, 0.9)'}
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
                boxShadow: colorMode === 'dark' ? 'none' : '0 0 10px rgba(70, 160, 200, 0.4)'
              }}
            >
              About Wryterio
            </Heading>
          <Text 
            fontSize="xl" 
            maxW="container.md" 
            mx="auto" 
            color={colors.textColor}
            lineHeight="tall"
          >
            A modern writing application designed for authors who want to focus on what matters most - their words.
          </Text>
          <Box 
            position="absolute" 
            bottom="-30px" 
            left="50%" 
            transform="translateX(-50%)" 
            width="150px" 
            height="2px" 
            bgGradient={colors.titleGradient}
          />
        </Box>

        {/* Mission Section */}
        <Box 
          mb={24} 
          bg={colors.contentBgColor}
          p={10} 
          borderRadius="xl" 
          boxShadow={elementStyles.boxShadowXl} 
          width="100%" 
          position="relative"
          borderTop="4px solid"
          borderColor={colors.accentColor}
        >
          <Heading 
            as="h2" 
            size="lg" 
            mb={6} 
            color={colors.accentColor}
            textAlign="center"
          >
            Our Mission
          </Heading>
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
        <Box mb={24} width="100%">
          <Heading 
            as="h2" 
            size="lg" 
            mb={12} 
            color={colors.secondaryAccent}
            textAlign="center"
            position="relative"
            _after={{
              content: '""',
              position: 'absolute',
              bottom: '-12px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '80px',
              height: '3px',
              bgGradient: colors.titleGradient,
              borderRadius: 'full'
            }}
          >
            Key Features
          </Heading>
          
          <Grid 
            templateColumns={`repeat(${columnCount}, 1fr)`} 
            gap={10} 
            mt={16}
          >
            <FeatureBox
              title="Chapter Management"
              description="Organize your book into chapters and easily navigate between them. Wryterio helps you 
              keep your writing structured and organized, making it easier to manage large writing projects."
              iconName="BookIcon"
            />
            
            <FeatureBox
              title="Distraction-Free Writing"
              description="Our clean, minimalist interface helps you focus on your writing without unnecessary 
              distractions. The simple design puts your content front and center."
              iconName="EditorIcon"
            />
            
            <FeatureBox
              title="Dark & Light Mode"
              description="Write comfortably day or night with theme support. Choose the visual theme that works 
              best for your environment and preferences."
              iconName="MoonIcon"
            />
          </Grid>
        </Box>

        {/* Future Plans Section */}
        <Box 
          mb={24} 
          bg={colors.contentBgColor} 
          p={10} 
          borderRadius="xl" 
          boxShadow={elementStyles.boxShadowXl} 
          width="100%"
          position="relative"
          borderTop="4px solid"
          borderColor={colors.secondaryAccent}
        >
          <Heading 
            as="h2" 
            size="lg" 
            mb={6} 
            color={colors.secondaryAccent}
            textAlign="center"
          >
            Future Plans
          </Heading>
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
        <Flex 
          justify="center" 
          gap={8} 
          mt={12}
          mb={8}
          width="100%"
          maxW="md"
          mx="auto"
        >
          <Link href="/" passHref style={{ width: '50%' }}>
            <Button 
              variant="outline" 
              size="lg"
              py={7}
              px={10}
              fontSize="lg"
              fontWeight="medium"
              borderRadius="md"
              borderWidth="2px"
              borderColor={colors.secondaryAccent}
              color={colors.secondaryAccent}
              _hover={{ 
                transform: animations.buttonHover.transform, 
                boxShadow: elementStyles.buttonShadow,
                borderColor: colors.secondaryAccentHover,
                color: colors.secondaryAccentHover
              }}
              transition={animations.buttonHover.transition}
              boxShadow={elementStyles.boxShadowMd}
              width="100%"
            >
              Back to Home
            </Button>
          </Link>
          
          <Link href="/editor" passHref style={{ width: '50%' }}>
          <Button 
                size="lg" 
                py={7}
                px={10}
                fontSize="lg"
                fontWeight="medium"
                borderRadius="md"
                borderWidth="2px"
                borderColor={colors.primaryButtonBorder}
                bg={colorMode === 'dark' ? 
                  colors.primaryButtonBg : 
                  'rgba(40, 180, 170, 0.95)'}
                color={colorMode === 'dark' ? 
                  colors.headingColor : 
                  'white'}
                _hover={{ 
                  transform: animations.buttonHover.transform, 
                  boxShadow: colorMode === 'dark' ? 
                    elementStyles.buttonShadow :
                    '0 5px 15px rgba(0, 180, 160, 0.3)',
                  bg: colorMode === 'dark' ? 
                    colors.primaryButtonHoverBg : 
                    'rgba(30, 190, 180, 1)',
                  borderColor: colors.primaryButtonHoverBorder
                }}
                transition={animations.buttonHover.transition}
                boxShadow={colorMode === 'dark' ? 
                  elementStyles.boxShadowLg : 
                  '0 4px 12px rgba(0, 180, 160, 0.2)'}
              >
                Start Writing
              </Button>
          </Link>
        </Flex>
      </Container>
    </Box>
  );
}

// Custom IconComponent using Lucide icons
