'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, ButtonProps, Text } from '@chakra-ui/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import theme from '@/theme/colors';

// Custom hook to use color mode
export function useColorMode() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, theme: nextTheme, setTheme } = useTheme();

  // Only access the theme on the client side after mounting
  const colorMode = mounted ? resolvedTheme || nextTheme || 'light' : 'light';

  // Set mounted state once component is mounted on client
  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleColorMode = () => {
    if (mounted) {
      setTheme(colorMode === 'dark' ? 'light' : 'dark');
    }
  };

  return { colorMode, toggleColorMode, mounted };
}

// Hook to get theme values based on color mode
export function useThemeValues() {
  const { colorMode, mounted } = useColorMode();

  if (!mounted) {
    // Default to dark theme during SSR
    return {
      colors: theme.colors,
      elementStyles: theme.elementStyles,
      animations: theme.animations,
    };
  }

  return colorMode === 'dark'
    ? {
        colors: theme.dark.colors,
        elementStyles: theme.dark.elementStyles,
        animations: theme.animations,
      }
    : {
        colors: theme.light.colors,
        elementStyles: theme.light.elementStyles,
        animations: theme.animations,
      };
}

// Color mode toggle button
export const ColorModeButton = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { colorMode, toggleColorMode, mounted } = useColorMode();

  // Use a simpler button during SSR to prevent hydration mismatches
  if (!mounted) {
    return (
      <Button ref={ref} {...props}>
        Theme
      </Button>
    );
  }

  return (
    <Button
      ref={ref}
      onClick={toggleColorMode}
      title={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      variant="outline"
      size="sm"
      minWidth={{ base: "unset", md: "100px" }}
      px={{ base: 3, md: 4 }}
      py={2}
      borderRadius="md"
      transition="all 0.2s ease"
      position="relative"
      overflow="hidden"
      display="flex"
      alignItems="center"
      justifyContent="center"
      borderColor={colorMode === 'dark' ? 'teal.600' : 'teal.500'}
      bg={colorMode === 'dark' ? 'rgba(20, 90, 90, 0.2)' : 'rgba(129, 230, 217, 0.1)'}
      _hover={{
        borderColor: colorMode === 'dark' ? 'teal.500' : 'teal.400',
        bg: colorMode === 'dark' ? 'rgba(20, 90, 90, 0.3)' : 'rgba(129, 230, 217, 0.2)',
      }}
      _active={{
        transform: 'scale(0.98)',
      }}
      {...props}
    >
      <Box
        display="inline-flex"
        mr={{ base: 1, md: 2 }}
        alignItems="center"
        color={colorMode === 'dark' ? 'yellow.300' : 'cyan.600'}
      >
        {colorMode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </Box>
      <Text
        fontSize="sm"
        fontWeight="medium"
        whiteSpace="nowrap"
        color={colorMode === 'dark' ? 'gray.100' : 'gray.700'}
      >
        {colorMode === 'dark' ? 'Light' : 'Dark'}
      </Text>
    </Button>
  );
});

ColorModeButton.displayName = 'ColorModeButton';

// ColorModeProvider
export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
