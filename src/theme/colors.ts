/**
 * Wryterio Theme Colors
 *
 * This file contains all the color definitions used throughout the application.
 * Any color changes should be made here to ensure consistency across all pages.
 */
import { ThemeAnimations, ThemeColors, ThemeConfig, ThemeElementStyles } from '@/models';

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
  inputPlaceholderColor: 'gray.500',
  inputOutlineColor: 'rgba(79, 209, 197, 0.5)',
  inputBoxShadow: '0 0 0 1px rgba(79, 209, 197, 0.15)',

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
  footerHeadingColor: 'gray.300',
  footerTextColor: 'gray.400',
  taglineColor: 'gray.200',
  taglineShadow: '0 2px 5px rgba(0,0,0,0.5)',

  // Active states
  activeItemBg: 'rgba(20, 120, 130, 0.5)',
  activeItemHoverBg: 'rgba(20, 120, 130, 0.6)',
  inactiveItemHoverBg: 'rgba(90, 90, 90, 0.1)',

  // Gradients
  titleGradient: 'linear(to-r, teal.400, cyan.400)',
  accentGradient: 'linear(to-r, teal.400, transparent)',
  activeIndicatorGradient: 'linear(to-b, teal.400, cyan.400)',
  chapterIndicatorGradient: 'linear(to-r, teal.400, cyan.600)',
  backgroundOverlayGradient:
    'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(10,10,20,0.75) 100%)',
  shimmerGradient:
    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%)',
  footerGradient:
    'linear-gradient(to bottom, rgba(20, 25, 35, 0.8) 0%, rgba(15, 20, 30, 0.9) 100%)',

  // Icon colors
  iconColor: '#4FD1C5',
  featureIconBg: 'rgba(79, 209, 197, 0.1)',

  // Button
  primaryButtonBg: 'teal.600',
  primaryButtonHoverBg: 'teal.500',
  primaryButtonActiveBg: 'teal.700',
  primaryButtonBorder: 'teal.600',
  primaryButtonHoverBorder: 'teal.500',

  // Overlay colors
  overlayBg: 'rgba(0, 0, 0, 0.2)',
  overlayHoverBg: 'rgba(0, 0, 0, 0.3)',
  scrollbarThumbBg: 'rgba(79, 209, 197, 0.3)',

  // Footer
  footerBg: 'gray.900',
  footerBorderColor: 'gray.700',
  footerDividerColor: 'gray.700',

  // Editor elements
  wordCountBg: 'rgba(0, 0, 0, 0.1)',
  editorContainerBg: 'rgba(15, 23, 30, 0.7)',
  editorTopGradient:
    'linear(to-r, rgba(45, 55, 72, 0.3), rgba(45, 55, 72, 0.2), rgba(45, 55, 72, 0.3))',

  // Tab elements
  activeTabColor: 'teal.200',
  inactiveTabColor: 'gray.300',
  tabHoverBg: 'rgba(255, 255, 255, 0.05)',
  tabScrollbarThumbBg: 'rgba(255, 255, 255, 0.2)',
  tabScrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
  tabIndicatorColor: 'teal.200',
  tabActiveBg: 'rgba(45, 212, 191, 0.1)',
  closeButtonHoverBg: 'rgba(255, 255, 255, 0.1)',

  // Card/Item elements
  cardActiveBg: 'rgba(45, 55, 72, 0.4)',
  cardActiveHoverBg: 'rgba(45, 55, 72, 0.5)',
  cardActiveColor: 'cyan.100',
  cardIconColor: 'gray.500',
  cardActiveIconColor: 'cyan.200',
  cardBoxShadow: 'inset 0 0 0 1px rgba(79, 209, 197, 0.3)',
  deleteButtonHoverBg: 'rgba(255, 0, 0, 0.15)',
  deleteButtonColor: 'red.300',
  expandButtonHoverBg: 'rgba(255, 255, 255, 0.08)',

  // Sortable items
  sortableItemActiveBg: 'rgba(20, 120, 130, 0.2)',
  sortableItemActiveHoverBg: 'rgba(20, 120, 130, 0.3)',
  sortableItemInactiveHoverBg: 'rgba(45, 55, 72, 0.3)',
  sortableItemActiveColor: 'teal.200',

  // Sidebar item elements
  sidebarItemActiveBg: 'rgba(20, 120, 130, 0.3)',
  sidebarItemActiveHoverBg: 'rgba(20, 120, 130, 0.4)',
  sidebarItemInactiveHoverBg: 'rgba(45, 55, 72, 0.4)',
  sidebarItemActiveColor: 'teal.200',
  sidebarItemExpandedLineBg: 'rgba(79, 209, 197, 0.2)',
  sidebarItemActiveIndicatorShadow: '0 0 8px rgba(79, 209, 197, 0.5)',

  // Pricing Dialog
  pricingHeaderBg: 'blue.900',
  pricingHeaderColor: 'white',
  freePlanBg: 'gray.800',
  freePlanHeadingColor: 'gray.100',
  premiumPlanBg: 'blue.900',
  premiumPlanBorderColor: 'blue.500',
  premiumPlanTagBg: 'blue.500',
  premiumPlanHeadingColor: 'blue.100',
  premiumPlanTextColor: 'white',
  premiumPlanPriceColor: 'white',
  premiumPlanDisclaimerColor: 'blue.200',
  upgradeButtonGradient: 'linear(to-r, blue.400, blue.500)',
  upgradeButtonHoverGradient: 'linear(to-r, blue.500, blue.600)',
  upgradeButtonActiveGradient: 'linear(to-r, blue.600, blue.700)',

  // Title Link
  titleLinkColor: 'white',
  titleLinkShadow: '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)',
  titleLinkUnderlineBg: 'teal.400',
  titleLinkUnderlineShadow: 'none',

  // Section Heading
  sectionHeadingColor: 'white',
  sectionHeadingShadow: '0 2px 4px rgba(0,0,0,0.3)',
  sectionHeadingDecorBg: 'teal.400',
  sectionHeadingDecorShadow: 'none',

  // Dialog Action Button
  dialogPrimaryBg: 'blue.600',
  dialogPrimaryHoverBg: 'blue.500',
  dialogPrimaryActiveBg: 'blue.600',
  dialogPrimaryBoxShadow: '0 2px 10px rgba(74, 144, 226, 0.15)',
  dialogSecondaryBg: 'gray.700',
  dialogSecondaryHoverBg: 'gray.600',
  dialogSecondaryColor: 'white',
  dialogDangerBg: 'red.600',
  dialogDangerHoverBg: 'red.500',
  dialogDangerActiveBg: 'red.600',
  dialogDangerBoxShadow: '0 2px 10px rgba(254, 178, 178, 0.15)',

  // Auth Pages
  authErrorBg: 'rgba(254, 178, 178, 0.2)',
  authErrorColor: 'red.200',
  authDividerBg: 'rgba(255,255,255,0.2)',
  authDividerColor: 'gray.400',
  authDeleteWarningBg: 'rgba(254, 215, 215, 0.2)',
  authDeleteWarningColor: 'red.200',
  authDeleteWarningBorder: 'red.500',

  // Danger mode
  dangerBg: 'red.900',
  dangerBorderColor: 'red.800',
  dangerIconBg: 'red.500',
  dangerIconColor: 'white',
  dangerHeadingColor: 'white',
  dangerTextColor: 'red.300',
  dangerHighlightBg: 'rgba(229, 62, 62, 0.15)',
  dangerHighlightBorderColor: 'red.500',
  dangerButtonBg: 'red.600',
  dangerButtonHoverBg: 'red.500',
  dangerButtonActiveBg: 'red.600',
  dangerButtonShadow: '0 2px 10px rgba(254, 178, 178, 0.15)',
  dangerToggleBg: '#4A5568',

  // Tiptap editor
  editorTextColor: '#E2E8F0',
  editorBlockquoteBorderColor: '#4A5568',
  editorBlockquoteTextColor: '#A0AEC0',
  editorCodeBlockBg: '#2D3748',
  editorCodeBlockColor: '#E2E8F0',
  editorCodeInlineBg: 'rgba(45, 55, 72, 0.5)',
  editorPlaceholderColor: '#718096',
  editorHrColor: '#4A5568',

  // Icons
  iconBg: 'rgba(20, 184, 166, 0.2)',

  // Section headings
  sectionHeadingBorderColor: 'rgba(255, 255, 255, 0.1)',
  sectionHeadingHoverBg: 'rgba(255, 255, 255, 0.05)',

  // Alerts
  alertSuccessBg: 'rgba(47, 133, 90, 0.8)',
  alertSuccessBorderColor: 'green.500',
  alertSuccessIconColor: 'green.500',
  alertSuccessIconBg: 'rgba(47, 133, 90, 0.2)',
  alertErrorBg: 'rgba(229, 62, 62, 0.8)',
  alertErrorBorderColor: 'red.500',
  alertErrorIconColor: 'red.500',
  alertErrorIconBg: 'rgba(229, 62, 62, 0.2)',
  alertWarningBg: 'rgba(221, 107, 32, 0.8)',
  alertWarningBorderColor: 'orange.500',
  alertWarningIconColor: 'orange.500',
  alertWarningIconBg: 'rgba(221, 107, 32, 0.2)',
  alertInfoBg: 'rgba(49, 130, 206, 0.8)',
  alertInfoBorderColor: 'blue.500',
  alertInfoIconColor: 'blue.500',
  alertInfoIconBg: 'rgba(49, 130, 206, 0.2)',
  alertBoxShadowDark: '0 4px 12px rgba(0, 0, 0, 0.3)',
  alertBoxShadowLight: '0 4px 12px rgba(0, 0, 0, 0.1)',

  // ColorMode Button
  colorModeButtonHoverBorderColor: 'teal.500',
  colorModeButtonHoverBg: 'rgba(20, 90, 90, 0.3)',
  colorModeButtonIconColor: 'yellow.300',
  colorModeButtonTextColor: 'gray.100',

  // Cookie Banner
  cookieBannerBg: 'gray.800',
  cookieBannerBorderColor: 'gray.700',
  cookieBannerLinkColor: 'blue.300',
  cookieBannerRejectButtonBorderColor: 'gray.600',
  cookieBannerRejectButtonColor: 'gray.300',
  cookieBannerRejectButtonHoverBg: 'gray.700',
  cookieBannerRejectButtonHoverBorderColor: 'gray.500',

  // Navbar
  navbarBg: 'gray.900',
  navbarBorderColor: 'whiteAlpha.100',
  navbarBoxShadow: 'none',
  navbarLogoColor: 'white',
  navbarLogoHoverColor: 'cyan.400',
  navbarMobileMenuButtonColor: 'white',
  navbarMobileMenuButtonHoverBg: 'whiteAlpha.200',

  // Policy Pages
  policyHeadingColor: 'gray.100',
  policyTextColor: 'gray.300',

  // Editor Toolbar
  editorToolbarBg: 'gray.800',
  editorToolbarBorderColor: 'gray.700',
  editorToolbarDividerColor: 'gray.700',

  // Dialog Header
  dialogHeaderBg: 'gray.800',
  dialogHeaderBorderColor: 'gray.700',
  dialogHeaderTextColor: 'white',
  dialogHeaderIconBg: 'blue.500',
  dialogCloseButtonColor: 'gray.300',
  dialogCloseButtonHoverColor: 'white',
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
  inputPlaceholderColor: 'gray.400',
  inputOutlineColor: 'rgba(49, 151, 149, 0.4)',
  inputBoxShadow: '0 0 0 1px rgba(49, 151, 149, 0.15)',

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
  footerHeadingColor: 'gray.600',
  footerTextColor: 'gray.500',
  taglineColor: 'rgba(50, 80, 110, 0.85)',
  taglineShadow: '0 1px 3px rgba(0,0,0,0.15)',

  // Active states - more distinct
  activeItemBg: 'rgba(49, 151, 149, 0.12)',
  activeItemHoverBg: 'rgba(49, 151, 149, 0.2)',
  inactiveItemHoverBg: 'rgba(240, 249, 255, 0.8)',

  // Gradients
  titleGradient: 'linear(to-r, teal.500, cyan.500)',
  accentGradient: 'linear(to-r, teal.400, transparent)',
  activeIndicatorGradient: 'linear(to-b, teal.400, cyan.400)',
  chapterIndicatorGradient: 'linear(to-r, teal.400, cyan.500)',
  backgroundOverlayGradient:
    'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(240,245,255,0.4) 50%, rgba(230,240,255,0.5) 100%)',
  shimmerGradient:
    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%)',
  footerGradient:
    'linear-gradient(to bottom, rgba(240, 245, 250, 0.8) 0%, rgba(255, 255, 255, 0.9) 100%)',

  // Icon colors
  iconColor: '#2c7a7b', // teal.600 for better visibility
  featureIconBg: 'rgba(79, 209, 197, 0.1)',

  // Button
  primaryButtonBg: 'teal.500',
  primaryButtonHoverBg: 'teal.600',
  primaryButtonActiveBg: 'teal.700',
  primaryButtonBorder: 'teal.500',
  primaryButtonHoverBorder: 'teal.600',

  // Overlay colors
  overlayBg: 'rgba(255, 255, 255, 0.2)',
  overlayHoverBg: 'rgba(255, 255, 255, 0.3)',
  scrollbarThumbBg: 'rgba(49, 151, 149, 0.2)',

  // Footer
  footerBg: 'gray.50',
  footerBorderColor: 'gray.200',
  footerDividerColor: 'gray.200',

  // Editor elements
  wordCountBg: 'rgba(0, 0, 0, 0.1)',
  editorContainerBg: 'rgba(255, 255, 255, 0.9)',
  editorTopGradient:
    'linear(to-r, rgba(226, 232, 240, 0.5), rgba(203, 213, 224, 0.3), rgba(226, 232, 240, 0.5))',

  // Tab elements
  activeTabColor: 'teal.600',
  inactiveTabColor: 'gray.600',
  tabHoverBg: 'rgba(0, 0, 0, 0.03)',
  tabScrollbarThumbBg: 'rgba(0, 0, 0, 0.2)',
  tabScrollbarColor: 'rgba(0, 0, 0, 0.2) transparent',
  tabIndicatorColor: 'teal.500',
  tabActiveBg: 'rgba(45, 212, 191, 0.05)',
  closeButtonHoverBg: 'rgba(0, 0, 0, 0.05)',

  // Card/Item elements
  cardActiveBg: 'rgba(226, 232, 240, 0.8)',
  cardActiveHoverBg: 'rgba(226, 232, 240, 0.9)',
  cardActiveColor: 'cyan.800',
  cardIconColor: 'gray.500',
  cardActiveIconColor: 'cyan.700',
  cardBoxShadow: 'inset 0 0 0 1px rgba(79, 209, 197, 0.3)',
  deleteButtonHoverBg: 'rgba(255, 0, 0, 0.1)',
  deleteButtonColor: 'red.500',
  expandButtonHoverBg: 'rgba(0, 0, 0, 0.04)',

  // Sortable items
  sortableItemActiveBg: 'rgba(226, 232, 240, 0.8)',
  sortableItemActiveHoverBg: 'rgba(226, 232, 240, 0.9)',
  sortableItemInactiveHoverBg: 'rgba(237, 242, 247, 0.8)',
  sortableItemActiveColor: 'teal.700',

  // Sidebar item elements
  sidebarItemActiveBg: 'rgba(49, 151, 149, 0.1)',
  sidebarItemActiveHoverBg: 'rgba(49, 151, 149, 0.2)',
  sidebarItemInactiveHoverBg: 'rgba(237, 242, 247, 0.8)',
  sidebarItemActiveColor: 'teal.600',
  sidebarItemExpandedLineBg: 'rgba(49, 151, 149, 0.15)',
  sidebarItemActiveIndicatorShadow: '0 0 8px rgba(49, 151, 149, 0.3)',

  // Pricing Dialog
  pricingHeaderBg: 'blue.50',
  pricingHeaderColor: 'blue.700',
  freePlanBg: 'white',
  freePlanHeadingColor: 'gray.700',
  premiumPlanBg: 'blue.50',
  premiumPlanBorderColor: 'blue.500',
  premiumPlanTagBg: 'blue.500',
  premiumPlanHeadingColor: 'blue.700',
  premiumPlanTextColor: 'blue.700',
  premiumPlanPriceColor: 'blue.700',
  premiumPlanDisclaimerColor: 'blue.600',
  upgradeButtonGradient: 'linear(to-r, blue.400, blue.500)',
  upgradeButtonHoverGradient: 'linear(to-r, blue.500, blue.600)',
  upgradeButtonActiveGradient: 'linear(to-r, blue.600, blue.700)',

  // Title Link
  titleLinkColor: 'rgba(30, 60, 110, 0.9)',
  titleLinkShadow: '0 0 25px rgba(100, 180, 255, 0.3)',
  titleLinkUnderlineBg: 'rgba(70, 160, 200, 0.8)',
  titleLinkUnderlineShadow: '0 0 10px rgba(70, 160, 200, 0.4)',

  // Section Heading
  sectionHeadingColor: 'rgba(30, 60, 110, 0.9)',
  sectionHeadingShadow: '0 1px 2px rgba(0,0,0,0.1)',
  sectionHeadingDecorBg: 'rgba(70, 160, 200, 0.8)',
  sectionHeadingDecorShadow: '0 0 10px rgba(70, 160, 200, 0.4)',

  // Dialog Action Button
  dialogPrimaryBg: 'blue.500',
  dialogPrimaryHoverBg: 'blue.400',
  dialogPrimaryActiveBg: 'blue.500',
  dialogPrimaryBoxShadow: '0 2px 10px rgba(74, 144, 226, 0.2)',
  dialogSecondaryBg: 'gray.100',
  dialogSecondaryHoverBg: 'gray.200',
  dialogSecondaryColor: 'gray.800',
  dialogDangerBg: 'red.500',
  dialogDangerHoverBg: 'red.400',
  dialogDangerActiveBg: 'red.500',
  dialogDangerBoxShadow: '0 2px 10px rgba(254, 178, 178, 0.2)',

  // Auth Pages
  authErrorBg: 'red.100',
  authErrorColor: 'red.800',
  authDividerBg: 'gray.200',
  authDividerColor: 'gray.500',
  authDeleteWarningBg: 'red.50',
  authDeleteWarningColor: 'red.800',
  authDeleteWarningBorder: 'red.500',

  // Danger mode
  dangerBg: 'red.50',
  dangerBorderColor: 'red.100',
  dangerIconBg: 'red.500',
  dangerIconColor: 'white',
  dangerHeadingColor: 'red.700',
  dangerTextColor: 'red.600',
  dangerHighlightBg: 'red.50',
  dangerHighlightBorderColor: 'red.500',
  dangerButtonBg: 'red.500',
  dangerButtonHoverBg: 'red.400',
  dangerButtonActiveBg: 'red.500',
  dangerButtonShadow: '0 2px 10px rgba(254, 178, 178, 0.2)',
  dangerToggleBg: '#4A5568',

  // Tiptap editor
  editorTextColor: '#1A202C',
  editorBlockquoteBorderColor: '#CBD5E0',
  editorBlockquoteTextColor: '#4A5568',
  editorCodeBlockBg: '#F7FAFC',
  editorCodeBlockColor: '#1A202C',
  editorCodeInlineBg: 'rgba(237, 242, 247, 0.7)',
  editorPlaceholderColor: '#A0AEC0',
  editorHrColor: '#E2E8F0',

  // Icons
  iconBg: 'rgba(20, 184, 166, 0.1)',

  // Section headings
  sectionHeadingBorderColor: 'gray.200',
  sectionHeadingHoverBg: 'gray.50',

  // Alerts
  alertSuccessBg: 'rgba(47, 133, 90, 0.8)',
  alertSuccessBorderColor: 'green.500',
  alertSuccessIconColor: 'green.500',
  alertSuccessIconBg: 'rgba(47, 133, 90, 0.2)',
  alertErrorBg: 'rgba(229, 62, 62, 0.8)',
  alertErrorBorderColor: 'red.500',
  alertErrorIconColor: 'red.500',
  alertErrorIconBg: 'rgba(229, 62, 62, 0.2)',
  alertWarningBg: 'rgba(221, 107, 32, 0.8)',
  alertWarningBorderColor: 'orange.500',
  alertWarningIconColor: 'orange.500',
  alertWarningIconBg: 'rgba(221, 107, 32, 0.2)',
  alertInfoBg: 'rgba(49, 130, 206, 0.8)',
  alertInfoBorderColor: 'blue.500',
  alertInfoIconColor: 'blue.500',
  alertInfoIconBg: 'rgba(49, 130, 206, 0.2)',
  alertBoxShadowDark: '0 4px 12px rgba(0, 0, 0, 0.3)',
  alertBoxShadowLight: '0 4px 12px rgba(0, 0, 0, 0.1)',

  // ColorMode Button
  colorModeButtonHoverBorderColor: 'teal.400',
  colorModeButtonHoverBg: 'rgba(129, 230, 217, 0.2)',
  colorModeButtonIconColor: 'cyan.600',
  colorModeButtonTextColor: 'gray.700',

  // Cookie Banner
  cookieBannerBg: 'white',
  cookieBannerBorderColor: 'gray.200',
  cookieBannerLinkColor: 'blue.600',
  cookieBannerRejectButtonBorderColor: 'gray.300',
  cookieBannerRejectButtonColor: 'gray.700',
  cookieBannerRejectButtonHoverBg: 'gray.100',
  cookieBannerRejectButtonHoverBorderColor: 'gray.400',

  // Navbar
  navbarBg: 'white',
  navbarBorderColor: 'gray.200',
  navbarBoxShadow: 'sm',
  navbarLogoColor: 'gray.800',
  navbarLogoHoverColor: 'cyan.600',
  navbarMobileMenuButtonColor: 'gray.700',
  navbarMobileMenuButtonHoverBg: 'gray.100',

  // Policy Pages
  policyHeadingColor: 'gray.700',
  policyTextColor: 'gray.700',

  // Editor Toolbar
  editorToolbarBg: 'gray.50',
  editorToolbarBorderColor: 'gray.200',
  editorToolbarDividerColor: 'gray.200',

  // Dialog Header
  dialogHeaderBg: 'gray.50',
  dialogHeaderBorderColor: 'gray.200',
  dialogHeaderTextColor: 'gray.800',
  dialogHeaderIconBg: 'blue.500',
  dialogCloseButtonColor: 'gray.600',
  dialogCloseButtonHoverColor: 'black',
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
