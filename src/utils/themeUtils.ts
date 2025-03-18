/**
 * Utility functions for working with themes
 */

/**
 * Get theme value based on current color mode
 * 
 * @param darkValue The value to use in dark mode
 * @param lightValue The value to use in light mode
 * @param isDark Whether dark mode is active
 * @returns The appropriate value for the current theme
 */
export const getThemeValue = <T,>(darkValue: T, lightValue: T, isDark: boolean): T => {
  return isDark ? darkValue : lightValue;
};

/**
 * Get a color value for the current theme
 * 
 * @param darkModeColor The color to use in dark mode
 * @param lightModeColor The color to use in light mode
 * @param colorMode The current color mode ('dark' or 'light')
 * @returns The appropriate color for the current theme
 */
export const getThemeColor = (
  darkModeColor: string,
  lightModeColor: string,
  colorMode: string
): string => {
  return colorMode === 'dark' ? darkModeColor : lightModeColor;
}; 