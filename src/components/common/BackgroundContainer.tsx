import { Box, BoxProps } from '@chakra-ui/react';
import { useColorMode } from '@/components/ui/color-mode';
import { useThemeValues } from '@/components/ui/color-mode';
import { ReactNode } from 'react';
import { keyframes } from '@emotion/react';

export interface BackgroundContainerProps extends BoxProps {
  children: ReactNode;
  showVideo?: boolean;
  videoSrc?: string;
  videoOpacity?: number;
}

export const BackgroundContainer = ({
  children,
  showVideo = true,
  videoSrc = '/background.mp4',
  videoOpacity,
  ...props
}: BackgroundContainerProps) => {
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  
  // Default opacity based on theme if not provided
  const opacity = videoOpacity ?? (colorMode === 'dark' ? 0.15 : 0.45);
  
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
      {...props}
    >
      {/* Background video with blur effect */}
      {showVideo && (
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
            opacity: opacity, // Dynamic opacity based on theme
          }}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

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
      
      {/* Content container */}
      {children}
    </Box>
  );
}; 