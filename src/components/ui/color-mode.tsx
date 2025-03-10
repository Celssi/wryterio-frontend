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
  
  // Use the appropriate theme based on color mode
  const themeValues = colorMode === 'dark' ? theme.dark : theme.light;
  
  return {
    colors: mounted ? themeValues.colors : theme.colors,
    elementStyles: mounted ? themeValues.elementStyles : theme.elementStyles,
    animations: theme.animations,
  };
}

// Color mode toggle button
export const ColorModeButton = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { colorMode, toggleColorMode, mounted } = useColorMode();
  const isDark = colorMode === 'dark';

  // Use a simpler button during SSR to prevent hydration mismatches
  if (!mounted) {
    return (
      <Button ref={ref} {...props}>
        Theme
      </Button>
    );
  }

  // Define theme-dependent styles
  const styles = {
    borderColor: isDark ? 'teal.600' : 'teal.500',
    hoverBorderColor: isDark ? 'teal.500' : 'teal.400',
    bg: isDark ? 'rgba(20, 90, 90, 0.2)' : 'rgba(129, 230, 217, 0.1)',
    hoverBg: isDark ? 'rgba(20, 90, 90, 0.3)' : 'rgba(129, 230, 217, 0.2)',
    iconColor: isDark ? 'yellow.300' : 'cyan.600',
    textColor: isDark ? 'gray.100' : 'gray.700',
  };

  return (
    <Button
      ref={ref}
      onClick={toggleColorMode}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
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
      borderColor={styles.borderColor}
      bg={styles.bg}
      _hover={{
        borderColor: styles.hoverBorderColor,
        bg: styles.hoverBg,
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
        color={styles.iconColor}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </Box>
      <Text
        fontSize="sm"
        fontWeight="medium"
        whiteSpace="nowrap"
        color={styles.textColor}
      >
        {isDark ? 'Light' : 'Dark'}
      </Text>
    </Button>
  );
});

ColorModeButton.displayName = 'ColorModeButton';
