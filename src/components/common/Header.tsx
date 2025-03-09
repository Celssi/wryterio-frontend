import { Box, Flex, Heading, Text, BoxProps } from '@chakra-ui/react';
import Link from 'next/link';
import { useColorMode } from '@/components/ui/color-mode';
import { useThemeValues } from '@/components/ui/color-mode';

export interface HeaderProps extends BoxProps {
  variant?: 'full' | 'compact';
  showTagline?: boolean;
  layout?: 'centered' | 'split';
  title?: string;
  subtitle?: string;
  titleLink?: string;
}

export const Header = ({
  variant = 'full',
  showTagline = true,
  layout = 'split',
  title = 'Wryterio',
  subtitle = 'Let your words flow',
  titleLink = '/',
  ...props
}: HeaderProps) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  
  const isCompact = variant === 'compact';
  const isCentered = layout === 'centered';
  
  return (
    <Box position="relative" width="100%" {...props}>
      {/* Conditionally render either split or centered layout */}
      {isCentered ? (
        // Centered layout for landing page
        <>
          {/* Centered title and tagline */}
          <Box textAlign="center" mb={isCompact ? 4 : 6} mt={isCompact ? 10 : { base: 6, md: 20 }}>
            <Link href={titleLink} passHref>
              <Box>
                <Heading
                  as="h1"
                  size={isCompact ? "md" : { base: '3xl', md: '4xl' }}
                  fontWeight="extrabold"
                  letterSpacing="tight"
                  textShadow={
                    colorMode === 'dark'
                      ? '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)'
                      : '0 0 25px rgba(100, 180, 255, 0.3)'
                  }
                  color={colorMode === 'dark' ? 'white' : 'rgba(30, 60, 110, 0.9)'}
                  position="relative"
                  textAlign="center"
                  _after={!isCompact ? {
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
                  } : undefined}
                >
                  {title}
                </Heading>
              </Box>
            </Link>
            
            {/* Tagline for centered layout */}
            {showTagline && !isCompact && (
              <Text
                fontSize="lg"
                color={colorMode === 'dark' ? 'gray.200' : 'rgba(50, 80, 110, 0.85)'}
                fontStyle="italic"
                textShadow={
                  colorMode === 'dark' ? '0 2px 5px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.15)'
                }
                mt={4}
                mb={6}
                fontWeight={colorMode === 'dark' ? 'normal' : 'medium'}
                textAlign="center"
              >
                {subtitle}
              </Text>
            )}
          </Box>
        </>
      ) : (
        // Split layout with Flex (for dashboard/editor pages)
        <Flex 
          width="100%" 
          justifyContent="space-between" 
          alignItems="center"
          mb={isCompact ? 4 : 6}
        >
          {/* Title */}
          <Box 
            flexGrow={1}
            textAlign="center"
          >
            <Link href={titleLink} passHref>
              <Box>
                <Heading
                  as="h1"
                  size={isCompact ? "md" : { base: '3xl', md: '4xl' }}
                  fontWeight="extrabold"
                  letterSpacing="tight"
                  textShadow={
                    colorMode === 'dark'
                      ? '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)'
                      : '0 0 25px rgba(100, 180, 255, 0.3)'
                  }
                  color={colorMode === 'dark' ? 'white' : 'rgba(30, 60, 110, 0.9)'}
                  position="relative"
                  textAlign="center"
                  _after={!isCompact ? {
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
                  } : undefined}
                >
                  {title}
                </Heading>
              </Box>
            </Link>
          </Box>
        </Flex>
      )}
      
      {/* Tagline for split layout - only shown if not in centered layout */}
      {showTagline && !isCompact && !isCentered && (
        <Text
          fontSize="lg"
          color={colorMode === 'dark' ? 'gray.200' : 'rgba(50, 80, 110, 0.85)'}
          fontStyle="italic"
          textShadow={
            colorMode === 'dark' ? '0 2px 5px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.15)'
          }
          mt={4}
          mb={6}
          fontWeight={colorMode === 'dark' ? 'normal' : 'medium'}
          textAlign="center"
        >
          {subtitle}
        </Text>
      )}
    </Box>
  );
}; 