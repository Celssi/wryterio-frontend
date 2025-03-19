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
