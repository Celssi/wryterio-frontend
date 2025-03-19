/**
 * Theme utilities for consistent styling across the application
 */

/**
 * Get theme value based on current color mode
 *
 * @param darkValue The value to use in dark mode
 * @param lightValue The value to use in light mode
 * @param isDark Whether dark mode is active
 * @returns The appropriate value for the current theme
 */
export const getThemeValue = <T>(darkValue: T, lightValue: T, isDark: boolean): T => {
  return isDark ? darkValue : lightValue;
};

/**
 * Get a theme color value based on the color name and shade
 * 
 * @param color The color name (e.g., 'blue', 'green')
 * @param shade The shade number (e.g., 500, 600)
 * @param isDark Whether dark mode is active
 * @returns The theme color value
 */
export function getThemeColor(color: string, shade: number, isDark: boolean): string {
  // This is a simplified mapping - in a real app, you might get these from the theme
  const colorMap: { [key: string]: { [key: number]: { dark: string; light: string } } } = {
    blue: {
      500: { dark: '#4299E1', light: '#3182CE' },
      600: { dark: '#3182CE', light: '#2C5282' },
      700: { dark: '#2B6CB0', light: '#2C5282' },
    },
    green: {
      500: { dark: '#48BB78', light: '#38A169' },
      600: { dark: '#38A169', light: '#2F855A' },
      700: { dark: '#2F855A', light: '#276749' },
    },
    yellow: {
      500: { dark: '#ECC94B', light: '#D69E2E' },
      600: { dark: '#D69E2E', light: '#B7791F' },
      700: { dark: '#B7791F', light: '#744210' },
    },
    red: {
      500: { dark: '#F56565', light: '#E53E3E' },
      600: { dark: '#E53E3E', light: '#C53030' },
      700: { dark: '#C53030', light: '#9B2C2C' },
    },
    purple: {
      500: { dark: '#9F7AEA', light: '#805AD5' },
      600: { dark: '#805AD5', light: '#6B46C1' },
      700: { dark: '#6B46C1', light: '#553C9A' },
    },
    gray: {
      300: { dark: '#CBD5E0', light: '#E2E8F0' },
      400: { dark: '#A0AEC0', light: '#CBD5E0' },
      500: { dark: '#718096', light: '#4A5568' },
      600: { dark: '#4A5568', light: '#718096' },
      700: { dark: '#2D3748', light: '#4A5568' },
    },
  };

  const colorInfo = colorMap[color]?.[shade];
  if (!colorInfo) return isDark ? '#718096' : '#4A5568'; // Default to gray.500

  return isDark ? colorInfo.dark : colorInfo.light;
}
