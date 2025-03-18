/**
 * Get the background color for completion percentage based on completion ratio
 * @param completion Completion ratio (0-1+)
 * @param isDark Whether dark mode is active
 * @returns The appropriate background color
 */
export const getCompletionBgColor = (completion: number, isDark: boolean): string => {
  if (completion >= 0.9 && completion <= 1.1) {
    // Good progress - within 10%
    return isDark ? 'green.800' : 'green.100';
  } else if (completion >= 0.8 && completion < 0.9) {
    // Under target - 10-20% below
    return isDark ? 'yellow.800' : 'yellow.100';
  } else if (completion > 1.1 && completion <= 1.2) {
    // Over target - 10-20% above
    return isDark ? 'blue.800' : 'blue.100';
  } else if (completion < 0.8) {
    // Far under target - more than 20% below
    return isDark ? 'red.800' : 'red.100';
  } else if (completion > 1.2) {
    // Far over target - more than 20% above
    return isDark ? 'purple.800' : 'purple.100';
  }
  return isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.05)';
};

/**
 * Get the text color for completion percentage based on completion ratio
 * @param completion Completion ratio (0-1+)
 * @param isDark Whether dark mode is active
 * @param mutedTextColor The default muted text color to use as fallback
 * @returns The appropriate text color
 */
export const getCompletionTextColor = (
  completion: number, 
  isDark: boolean,
  mutedTextColor: string
): string => {
  if (completion >= 0.9 && completion <= 1.1) {
    return isDark ? 'green.200' : 'green.800';
  } else if (completion >= 0.8 && completion < 0.9) {
    return isDark ? 'yellow.200' : 'yellow.800';
  } else if (completion > 1.1 && completion <= 1.2) {
    return isDark ? 'blue.200' : 'blue.800';
  } else if (completion < 0.8) {
    return isDark ? 'red.200' : 'red.800';
  } else if (completion > 1.2) {
    return isDark ? 'purple.200' : 'purple.800';
  }
  return mutedTextColor;
}; 