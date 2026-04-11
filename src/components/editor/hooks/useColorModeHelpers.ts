import { useThemeValues } from '@/components/ui';

/**
 * Combines theme token access with common color-mode helpers for editor UI.
 */
export const useColorModeHelpers = () => {
  const { colorMode, colors, elementStyles } = useThemeValues();
  const isDark = colorMode === 'dark';

  return {
    isDark,
    colors,
    elementStyles,
    colorMode,
  };
};
