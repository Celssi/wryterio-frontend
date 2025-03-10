/**
 * Theme Models
 *
 * This file contains models related to theming and styling.
 */

/**
 * Color definitions for a theme
 */
export interface ThemeColors {
  // Background colors
  bgColor: string;
  contentBgColor: string;
  editorBgColor: string;
  sidebarBg: string;
  headerBg: string;
  subHeaderBg: string;

  // Border colors
  borderColor: string;

  // Input fields
  inputBg: string;
  textareaHoverBg: string;
  inputBorderColor: string;
  inputFocusBorderColor: string;

  // Accent colors
  accentColor: string;
  accentHoverColor: string;
  accentActiveColor: string;
  secondaryAccent: string;
  secondaryAccentHover: string;

  // Text colors
  headingColor: string;
  textColor: string;
  mutedTextColor: string;

  // States
  activeItemBg: string;
  activeItemHoverBg: string;
  inactiveItemHoverBg: string;

  // Gradients
  titleGradient: string;
  accentGradient: string;
  activeIndicatorGradient: string;
  chapterIndicatorGradient: string;

  // Icon colors
  iconColor: string;

  // Button colors
  primaryButtonBg: string;
  primaryButtonHoverBg: string;
  primaryButtonActiveBg: string;
  primaryButtonBorder: string;
  primaryButtonHoverBorder: string;
}

/**
 * Element style definitions for a theme
 */
export interface ThemeElementStyles {
  // Gradients
  backgroundGradient: string;
  headerGradient: string;
  sidebarGradient: string;
  editorGradient: string;

  // Shadows
  buttonShadow: string;
  boxShadowSm: string;
  boxShadowMd: string;
  boxShadowLg: string;
  boxShadowXl: string;
  boxShadow2xl: string;
  editorShadow: string;

  // Effects
  accentGlow: {
    position: string;
    top: string;
    right: string;
    width: string;
    height: string;
    bgGradient: string;
    opacity: string;
    filter: string;
    zIndex: string;
  };
  secondaryGlow: {
    position: string;
    bottom: string;
    left: string;
    width: string;
    height: string;
    bgGradient: string;
    opacity: string;
    filter: string;
    zIndex: string;
  };
}

/**
 * Animation definitions
 */
export interface ThemeAnimations {
  buttonHover: {
    transform: string;
    transition: string;
  };
  buttonActive: {
    transform: string;
  };
}

/**
 * Complete theme configuration
 */
export interface ThemeConfig {
  // Default theme (used for SSR)
  colors: ThemeColors;
  elementStyles: ThemeElementStyles;
  animations: ThemeAnimations;

  // Theme variants
  light: {
    colors: ThemeColors;
    elementStyles: ThemeElementStyles;
  };
  dark: {
    colors: ThemeColors;
    elementStyles: ThemeElementStyles;
  };
}
