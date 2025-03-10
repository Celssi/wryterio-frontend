/**
 * Wryterio Theme Colors
 *
 * This file contains all the color definitions used throughout the application.
 * Any color changes should be made here to ensure consistency across all pages.
 */

import { ThemeAnimations, ThemeColors, ThemeConfig, ThemeElementStyles } from '@/models/theme';

// Animation definitions (shared between themes)
export const animations: ThemeAnimations = {
  buttonHover: {
    transform: 'translateY(-2px)',
    transition: 'all 0.2s',
  },
  buttonActive: {
    transform: 'translateY(0)',
  },
};

// Dark theme colors
export const darkColors: ThemeColors = {
  // Background colors
  bgColor: 'black',
  contentBgColor: '#111418', // slightly blue-tinted dark background
  editorBgColor: '#0f1216', // even darker with a hint of blue
  sidebarBg: '#162029', // dark blue-tinted color
  headerBg: '#14232b',
  subHeaderBg: '#101b22',

  // Border colors
  borderColor: 'gray.700',

  // Input fields
  inputBg: 'rgba(16, 42, 54, 0.4)', // semi-transparent teal/blue
  textareaHoverBg: 'rgba(20, 45, 60, 0.6)',
  inputBorderColor: 'rgba(79, 209, 197, 0.3)',
  inputFocusBorderColor: 'teal.300',

  // Accent colors
  accentColor: 'teal.400',
  accentHoverColor: 'teal.500',
  accentActiveColor: 'teal.600',

  // Secondary accent
  secondaryAccent: 'cyan.400',
  secondaryAccentHover: 'cyan.300',

  // Text colors
  headingColor: 'white',
  textColor: 'gray.300',
  mutedTextColor: 'gray.400',

  // Active states
  activeItemBg: 'rgba(20, 120, 130, 0.5)',
  activeItemHoverBg: 'rgba(20, 120, 130, 0.6)',
  inactiveItemHoverBg: 'rgba(90, 90, 90, 0.1)',

  // Gradients
  titleGradient: 'linear(to-r, teal.400, cyan.400)',
  accentGradient: 'linear(to-r, teal.400, transparent)',
  activeIndicatorGradient: 'linear(to-b, teal.400, cyan.400)',
  chapterIndicatorGradient: 'linear(to-r, teal.400, cyan.600)',

  // Icon colors
  iconColor: '#4FD1C5',

  // Button
  primaryButtonBg: 'teal.600',
  primaryButtonHoverBg: 'teal.500',
  primaryButtonActiveBg: 'teal.700',
  primaryButtonBorder: 'teal.600',
  primaryButtonHoverBorder: 'teal.500',
};

// Light theme colors - significantly lighter
export const lightColors: ThemeColors = {
  // Background colors
  bgColor: '#ffffff',
  contentBgColor: '#f8fafc', // very light blue-gray with more clarity
  editorBgColor: '#ffffff', // pure white
  sidebarBg: '#eef2f6', // lighter blue-gray
  headerBg: '#e6f0f9',
  subHeaderBg: '#ebf5fa',

  // Border colors
  borderColor: 'gray.200',

  // Input fields
  inputBg: 'rgba(240, 249, 255, 0.7)', // lighter blue tint with more opacity
  textareaHoverBg: 'rgba(236, 252, 255, 0.9)',
  inputBorderColor: 'rgba(79, 209, 197, 0.25)',
  inputFocusBorderColor: 'teal.400',

  // Accent colors - slightly more vibrant
  accentColor: 'teal.500',
  accentHoverColor: 'teal.600',
  accentActiveColor: 'teal.700',

  // Secondary accent
  secondaryAccent: 'cyan.500',
  secondaryAccentHover: 'cyan.600',

  // Text colors - improved contrast
  headingColor: '#0f172a', // darker for better contrast
  textColor: 'gray.700',
  mutedTextColor: 'gray.500',

  // Active states - more distinct
  activeItemBg: 'rgba(49, 151, 149, 0.12)',
  activeItemHoverBg: 'rgba(49, 151, 149, 0.2)',
  inactiveItemHoverBg: 'rgba(240, 249, 255, 0.8)',

  // Gradients
  titleGradient: 'linear(to-r, teal.500, cyan.500)',
  accentGradient: 'linear(to-r, teal.400, transparent)',
  activeIndicatorGradient: 'linear(to-b, teal.400, cyan.400)',
  chapterIndicatorGradient: 'linear(to-r, teal.400, cyan.500)',

  // Icon colors
  iconColor: '#2c7a7b', // teal.600 for better visibility

  // Button
  primaryButtonBg: 'teal.500',
  primaryButtonHoverBg: 'teal.600',
  primaryButtonActiveBg: 'teal.700',
  primaryButtonBorder: 'teal.500',
  primaryButtonHoverBorder: 'teal.600',
};

// Dark theme element-specific styling
export const darkElementStyles: ThemeElementStyles = {
  // Common gradients
  backgroundGradient:
    'radial-gradient(circle at 25% 10%, rgba(10, 60, 80, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 90%, rgba(16, 70, 90, 0.08) 0%, transparent 50%)',
  headerGradient: 'linear-gradient(to right, rgba(17, 45, 60, 0.8) 0%, rgba(12, 35, 47, 0.8) 100%)',
  sidebarGradient:
    'linear-gradient(to bottom, rgba(32, 67, 84, 0.2) 0%, rgba(8, 28, 35, 0.2) 100%)',
  editorGradient:
    'radial-gradient(circle at 15% 50%, rgba(10, 50, 70, 0.1) 0%, transparent 60%), radial-gradient(circle at 85% 30%, rgba(10, 50, 70, 0.08) 0%, transparent 50%)',

  // Shadows
  buttonShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.1)',
  boxShadowSm:
    '0px 2px 4px color-mix(in srgb, black 64%, transparent), 0px 0px 1px inset color-mix(in srgb, var(--chakra-colors-gray-300) 30%, transparent)',
  boxShadowMd:
    '0px 4px 8px color-mix(in srgb, black 64%, transparent), 0px 0px 1px inset color-mix(in srgb, var(--chakra-colors-gray-300) 30%, transparent)',
  boxShadowLg:
    '0px 8px 16px color-mix(in srgb, black 64%, transparent), 0px 0px 1px inset color-mix(in srgb, var(--chakra-colors-gray-300) 30%, transparent)',
  boxShadowXl:
    '0px 16px 24px color-mix(in srgb, black 64%, transparent), 0px 0px 1px inset color-mix(in srgb, var(--chakra-colors-gray-300) 30%, transparent)',
  boxShadow2xl:
    '0px 24px 40px color-mix(in srgb, black 64%, transparent), 0px 0px 1px inset color-mix(in srgb, var(--chakra-colors-gray-300) 30%, transparent)',
  editorShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',

  // Effects
  accentGlow: {
    position: 'absolute',
    top: '10%',
    right: '15%',
    width: '300px',
    height: '300px',
    bgGradient: 'radial(teal.900, transparent 70%)',
    opacity: '0.15',
    filter: 'blur(40px)',
    zIndex: '1',
  },

  secondaryGlow: {
    position: 'absolute',
    bottom: '15%',
    left: '10%',
    width: '250px',
    height: '250px',
    bgGradient: 'radial(cyan.900, transparent 70%)',
    opacity: '0.1',
    filter: 'blur(30px)',
    zIndex: '1',
  },
};

// Light theme element-specific styling
export const lightElementStyles: ThemeElementStyles = {
  // Common gradients - softer and more subtle
  backgroundGradient:
    'radial-gradient(circle at 25% 10%, rgba(100, 200, 230, 0.05) 0%, transparent 50%), radial-gradient(circle at 75% 90%, rgba(79, 209, 197, 0.04) 0%, transparent 50%)',
  headerGradient:
    'linear-gradient(to right, rgba(236, 253, 255, 0.8) 0%, rgba(236, 250, 254, 0.8) 100%)',
  sidebarGradient:
    'linear-gradient(to bottom, rgba(236, 253, 255, 0.5) 0%, rgba(240, 248, 255, 0.5) 100%)',
  editorGradient:
    'radial-gradient(circle at 15% 50%, rgba(240, 255, 255, 0.4) 0%, transparent 70%), radial-gradient(circle at 85% 30%, rgba(224, 250, 250, 0.3) 0%, transparent 60%)',

  // Shadows - more refined with less intensity
  buttonShadow: '0 2px 5px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)',
  boxShadowSm: '0px 1px 2px rgba(0, 0, 0, 0.03), 0px 0px 1px rgba(0, 0, 0, 0.03)',
  boxShadowMd: '0px 2px 4px rgba(0, 0, 0, 0.04), 0px 0px 1px rgba(0, 0, 0, 0.03)',
  boxShadowLg: '0px 4px 6px rgba(0, 0, 0, 0.03), 0px 1px 3px rgba(0, 0, 0, 0.03)',
  boxShadowXl: '0px 8px 12px rgba(0, 0, 0, 0.03), 0px 1px 2px rgba(0, 0, 0, 0.02)',
  boxShadow2xl: '0px 12px 24px rgba(0, 0, 0, 0.03), 0px 1px 2px rgba(0, 0, 0, 0.02)',
  editorShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',

  // Effects - softer glows for light mode
  accentGlow: {
    position: 'absolute',
    top: '10%',
    right: '15%',
    width: '300px',
    height: '300px',
    bgGradient: 'radial(teal.50, transparent 70%)',
    opacity: '0.4',
    filter: 'blur(60px)',
    zIndex: '1',
  },

  secondaryGlow: {
    position: 'absolute',
    bottom: '15%',
    left: '10%',
    width: '250px',
    height: '250px',
    bgGradient: 'radial(cyan.50, transparent 70%)',
    opacity: '0.4',
    filter: 'blur(50px)',
    zIndex: '1',
  },
};

// Export theme object with both variants
const themeConfig: ThemeConfig = {
  // Default colors (used during SSR)
  colors: darkColors,
  elementStyles: darkElementStyles,
  animations,

  // Theme variants
  light: {
    colors: lightColors,
    elementStyles: lightElementStyles,
  },
  dark: {
    colors: darkColors,
    elementStyles: darkElementStyles,
  },
};

export default themeConfig;
