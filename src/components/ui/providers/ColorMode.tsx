'use client';

import { useLocalization } from '@/hooks';
import type { ThemeAnimations, ThemeColors, ThemeElementStyles } from '@/models';
import theme from '@/theme/colors';
import { Box, Button, ButtonProps, Text } from '@chakra-ui/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type ColorThemeContextValue = {
  colorMode: string;
  toggleColorMode: () => void;
  mounted: boolean;
  colors: ThemeColors;
  elementStyles: ThemeElementStyles;
  animations: ThemeAnimations;
};

const ColorThemeContext = createContext<ColorThemeContextValue | null>(null);

export function ColorThemeProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, theme: nextTheme, setTheme } = useTheme();

  const colorMode = mounted ? resolvedTheme || nextTheme || 'light' : 'light';

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleColorMode = useCallback(() => {
    if (!mounted) return;
    setTheme(colorMode === 'dark' ? 'light' : 'dark');
  }, [mounted, colorMode, setTheme]);

  const value = useMemo((): ColorThemeContextValue => {
    const themeValues = colorMode === 'dark' ? theme.dark : theme.light;
    return {
      colorMode,
      toggleColorMode,
      mounted,
      colors: mounted ? themeValues.colors : theme.colors,
      elementStyles: mounted ? themeValues.elementStyles : theme.elementStyles,
      animations: theme.animations,
    };
  }, [colorMode, toggleColorMode, mounted]);

  return <ColorThemeContext.Provider value={value}>{children}</ColorThemeContext.Provider>;
}

function useColorThemeContext(): ColorThemeContextValue {
  const ctx = useContext(ColorThemeContext);
  if (!ctx) {
    throw new Error('useColorMode and useThemeValues require ColorThemeProvider');
  }
  return ctx;
}

/** Full color theme context; prefer `useColorMode` / `useThemeValues` when you need a subset. */
export function useColorTheme() {
  return useColorThemeContext();
}

export function useColorMode() {
  const { colorMode, toggleColorMode, mounted } = useColorThemeContext();
  return { colorMode, toggleColorMode, mounted };
}

export function useThemeValues() {
  const { colors, elementStyles, animations, colorMode, mounted } = useColorThemeContext();
  return { colors, elementStyles, animations, colorMode, mounted };
}

export const ColorModeButton = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { colorMode, toggleColorMode, mounted, colors } = useColorTheme();
  const isDark = colorMode === 'dark';
  const { t } = useLocalization();

  if (!mounted) {
    return (
      <Button ref={ref} {...props}>
        {t('theme.label')}
      </Button>
    );
  }

  return (
    <Button
      ref={ref}
      onClick={toggleColorMode}
      title={isDark ? t('theme.lightMode') : t('theme.darkMode')}
      variant="outline"
      size="sm"
      minWidth={{ base: '40px', md: '100px' }}
      height="48px"
      px={{ base: 3, md: 4 }}
      py={3}
      borderRadius="md"
      transition="all 0.2s ease"
      position="relative"
      overflow="hidden"
      display="flex"
      alignItems="center"
      justifyContent="center"
      _hover={{
        borderColor: colors.colorModeButtonHoverBorderColor,
        bg: colors.colorModeButtonHoverBg,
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
        color={colors.colorModeButtonIconColor}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </Box>
      <Text
        fontSize="sm"
        fontWeight="medium"
        whiteSpace="nowrap"
        color={colors.colorModeButtonTextColor}
      >
        {isDark ? t('theme.light') : t('theme.dark')}
      </Text>
    </Button>
  );
});

ColorModeButton.displayName = 'ColorModeButton';
