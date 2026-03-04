'use client';

import { useThemeValues } from '@/components/ui';
import { Box, BoxProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface BackgroundContainerProps extends BoxProps {
  children: ReactNode;
}

export const BackgroundContainer = ({ children, ...props }: BackgroundContainerProps) => {
  const { colors, elementStyles } = useThemeValues();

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

      {children}
    </Box>
  );
};
