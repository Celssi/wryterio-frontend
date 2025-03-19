import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';

/**
 * A utility hook that combines color mode and theme values functionality
 * Used across multiple editor components to avoid repeating the same code
 */
export const useColorModeHelpers = () => {
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const isDark = colorMode === 'dark';

  return {
    isDark,
    colors,
    elementStyles,
    colorMode,
  };
};
