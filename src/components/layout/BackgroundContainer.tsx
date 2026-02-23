'use client';

import { useColorMode, useThemeValues } from '@/components/ui';
import { Box, BoxProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface BackgroundContainerProps extends BoxProps {
  children: ReactNode;
  showVideo?: boolean;
  videoSrc?: string;
  videoOpacity?: number;
}

export const BackgroundContainer = ({
  children,
  showVideo = true,
  videoSrc = '/background.mov',
  videoOpacity,
  ...props
}: BackgroundContainerProps) => {
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();

  // Default opacity based on theme if not provided
  const opacity = videoOpacity ?? (colorMode === 'dark' ? 0.35 : 0.45);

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
            position: 'fixed',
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
            transform: 'scale(1.1)',
            opacity: opacity,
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
        bg={colors.backgroundOverlayGradient}
      />

      {/* Content container */}
      {children}
    </Box>
  );
};
