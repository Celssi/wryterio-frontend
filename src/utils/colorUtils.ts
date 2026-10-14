/**
 * Get the background color for completion percentage based on completion ratio.
 * In-progress uses a neutral/progress colour; red is reserved for genuine problems.
 * @param completion Completion ratio (0-1+)
 * @param isDark Whether dark mode is active
 * @returns The appropriate background color
 */
export const getCompletionBgColor = (completion: number, isDark: boolean): string => {
  if (completion >= 1) {
    return isDark ? 'green.800' : 'green.100';
  }
  return isDark ? 'teal.800' : 'teal.100';
};

/**
 * Get the text color for completion percentage based on completion ratio.
 * In-progress uses a neutral/progress colour; red is reserved for genuine problems.
 * @param completion Completion ratio (0-1+)
 * @param isDark Whether dark mode is active
 * @param mutedTextColor The default muted text color to use as fallback
 * @returns The appropriate text color
 */
export const getCompletionTextColor = (
  completion: number,
  isDark: boolean,
  _mutedTextColor: string
): string => {
  if (completion >= 1) {
    return isDark ? 'green.200' : 'green.800';
  }
  return isDark ? 'teal.200' : 'teal.800';
};

/**
 * Convert a Chakra UI color to hex color code
 *
 * @param color The color from Chakra UI theme
 * @param isDarkMode Whether dark mode is active
 * @returns The hex color code
 */
export function chakraColorToHex(color: string, isDarkMode: boolean): string {
  // This is a simplified mapping - in a real app, you might get these from the theme
  const colorMap: { [key: string]: { dark: string; light: string } } = {
    'teal.500': { dark: '#38B2AC', light: '#319795' },
    'blue.500': { dark: '#4299E1', light: '#3182CE' },
    'green.500': { dark: '#48BB78', light: '#38A169' },
    'yellow.500': { dark: '#ECC94B', light: '#D69E2E' },
    'red.500': { dark: '#F56565', light: '#E53E3E' },
    'purple.500': { dark: '#9F7AEA', light: '#805AD5' },
    'gray.500': { dark: '#718096', light: '#4A5568' },
    'gray.300': { dark: '#CBD5E0', light: '#E2E8F0' },
    'gray.600': { dark: '#4A5568', light: '#718096' },
    'gray.400': { dark: '#A0AEC0', light: '#CBD5E0' },
  };

  const colorInfo = colorMap[color];
  if (!colorInfo) return '#888888'; // Default fallback

  return isDarkMode ? colorInfo.dark : colorInfo.light;
}
