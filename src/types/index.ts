/**
 * Common Types and Interfaces for Wryterio
 *
 * This file contains shared types used across the application
 */

import { ReactNode } from 'react';

export interface ThemeColors {
  bgColor: string;
  contentBgColor: string;
  editorBgColor: string;
  sidebarBg: string;
  headerBg: string;
  subHeaderBg: string;
  borderColor: string;
  inputBg: string;
  textareaHoverBg: string;
  inputBorderColor: string;
  inputFocusBorderColor: string;
  accentColor: string;
  accentHoverColor: string;
  accentActiveColor: string;
  secondaryAccent: string;
  secondaryAccentHover: string;
  headingColor: string;
  textColor: string;
  mutedTextColor: string;
  activeItemBg: string;
  activeItemHoverBg: string;
  inactiveItemHoverBg: string;
  titleGradient: string;
  accentGradient: string;
  activeIndicatorGradient: string;
  chapterIndicatorGradient: string;
  iconColor: string;
  primaryButtonBg: string;
  primaryButtonHoverBg: string;
  primaryButtonActiveBg: string;
  primaryButtonBorder: string;
  primaryButtonHoverBorder: string;
}

export interface ThemeElementStyles {
  backgroundGradient: string;
  headerGradient: string;
  sidebarGradient: string;
  editorGradient: string;
  buttonShadow: string;
  boxShadowSm: string;
  boxShadowMd: string;
  boxShadowLg: string;
  boxShadowXl: string;
  boxShadow2xl: string;
  editorShadow: string;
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

export interface ThemeAnimations {
  buttonHover: {
    transform: string;
    transition: string;
  };
  buttonActive: {
    transform: string;
  };
}

export interface ThemeConfig {
  colors: ThemeColors;
  elementStyles: ThemeElementStyles;
  animations: ThemeAnimations;
  light: {
    colors: ThemeColors;
    elementStyles: ThemeElementStyles;
  };
  dark: {
    colors: ThemeColors;
    elementStyles: ThemeElementStyles;
  };
}

// Common utility types
export type WithChildren<T = object> = T & { children: ReactNode };
