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
  inputPlaceholderColor: string;
  inputOutlineColor: string;
  inputBoxShadow: string;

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
  footerHeadingColor: string;
  footerTextColor: string;
  taglineColor: string;
  taglineShadow: string;

  // States
  activeItemBg: string;
  activeItemHoverBg: string;
  inactiveItemHoverBg: string;

  // Gradients
  titleGradient: string;
  accentGradient: string;
  activeIndicatorGradient: string;
  chapterIndicatorGradient: string;

  // Background gradients
  backgroundOverlayGradient: string;
  footerGradient: string;

  // Icon colors
  iconColor: string;
  featureIconBg: string;

  // Button colors
  primaryButtonBg: string;
  primaryButtonHoverBg: string;
  primaryButtonActiveBg: string;
  primaryButtonBorder: string;
  primaryButtonHoverBorder: string;
  primaryButtonColor: string;

  // Overlay colors
  overlayBg: string;
  overlayHoverBg: string;
  scrollbarThumbBg: string;

  // Footer colors
  footerBg: string;
  footerBorderColor: string;
  footerDividerColor: string;

  // Editor elements
  wordCountBg: string;
  editorContainerBg: string;

  // Tab elements
  activeTabColor: string;
  inactiveTabColor: string;
  tabHoverBg: string;
  tabScrollbarThumbBg: string;
  tabScrollbarColor: string;
  tabIndicatorColor: string;
  tabActiveBg: string;
  closeButtonHoverBg: string;

  // Card/Item elements
  cardActiveBg: string;
  cardActiveHoverBg: string;
  cardActiveColor: string;
  cardIconColor: string;
  cardActiveIconColor: string;
  cardBoxShadow: string;
  deleteButtonHoverBg: string;
  deleteButtonColor: string;
  expandButtonHoverBg: string;

  // Sortable items
  sortableItemActiveBg: string;
  sortableItemActiveHoverBg: string;
  sortableItemInactiveHoverBg: string;
  sortableItemActiveColor: string;

  // Sidebar item elements
  sidebarItemActiveBg: string;
  sidebarItemActiveHoverBg: string;
  sidebarItemInactiveHoverBg: string;
  sidebarItemActiveColor: string;
  sidebarItemExpandedLineBg: string;
  sidebarItemActiveIndicatorShadow: string;

  // Pricing Dialog
  pricingHeaderBg: string;
  pricingHeaderColor: string;
  freePlanBg: string;
  freePlanHeadingColor: string;
  premiumPlanBg: string;
  premiumPlanBorderColor: string;
  premiumPlanTagBg: string;
  premiumPlanHeadingColor: string;
  premiumPlanTextColor: string;
  premiumPlanPriceColor: string;
  premiumPlanDisclaimerColor: string;
  upgradeButtonGradient: string;
  upgradeButtonHoverGradient: string;
  upgradeButtonActiveGradient: string;

  // Title Link
  titleLinkColor: string;
  titleLinkShadow: string;
  titleLinkUnderlineBg: string;
  titleLinkUnderlineShadow: string;

  // Section Heading
  sectionHeadingColor: string;
  sectionHeadingShadow: string;
  sectionHeadingDecorBg: string;
  sectionHeadingDecorShadow: string;

  // Dialog Action Button
  dialogPrimaryBg: string;
  dialogPrimaryHoverBg: string;
  dialogPrimaryActiveBg: string;
  dialogPrimaryBoxShadow: string;
  dialogSecondaryBg: string;
  dialogSecondaryHoverBg: string;
  dialogSecondaryColor: string;
  dialogDangerBg: string;
  dialogDangerHoverBg: string;
  dialogDangerActiveBg: string;
  dialogDangerBoxShadow: string;

  // Auth Pages
  authErrorBg: string;
  authErrorColor: string;
  authDividerBg: string;
  authDividerColor: string;
  authDeleteWarningBg: string;
  authDeleteWarningColor: string;
  authDeleteWarningBorder: string;

  // Danger mode
  dangerBg: string;
  dangerBorderColor: string;
  dangerIconBg: string;
  dangerIconColor: string;
  dangerHeadingColor: string;
  dangerTextColor: string;
  dangerHighlightBg: string;
  dangerHighlightBorderColor: string;
  dangerButtonBg: string;
  dangerButtonHoverBg: string;
  dangerButtonActiveBg: string;
  dangerButtonShadow: string;
  dangerToggleBg: string;

  // Tiptap editor
  editorTextColor: string;
  editorBlockquoteBorderColor: string;
  editorBlockquoteTextColor: string;
  editorCodeBlockBg: string;
  editorCodeBlockColor: string;
  editorCodeInlineBg: string;
  editorPlaceholderColor: string;
  editorHrColor: string;

  // Section headings
  sectionHeadingBorderColor: string;
  sectionHeadingHoverBg: string;

  // Icons
  iconBg: string;

  // Alerts
  alertSuccessBg: string;
  alertSuccessBorderColor: string;
  alertSuccessIconColor: string;
  alertSuccessIconBg: string;
  alertErrorBg: string;
  alertErrorBorderColor: string;
  alertErrorIconColor: string;
  alertErrorIconBg: string;
  alertWarningBg: string;
  alertWarningBorderColor: string;
  alertWarningIconColor: string;
  alertWarningIconBg: string;
  alertInfoBg: string;
  alertInfoBorderColor: string;
  alertInfoIconColor: string;
  alertInfoIconBg: string;
  alertBoxShadowDark: string;
  alertBoxShadowLight: string;

  // ColorMode Button
  colorModeButtonHoverBorderColor: string;
  colorModeButtonHoverBg: string;
  colorModeButtonIconColor: string;
  colorModeButtonTextColor: string;

  // Cookie Banner
  cookieBannerBg: string;
  cookieBannerBorderColor: string;
  cookieBannerLinkColor: string;
  cookieBannerRejectButtonBorderColor: string;
  cookieBannerRejectButtonColor: string;
  cookieBannerRejectButtonHoverBg: string;
  cookieBannerRejectButtonHoverBorderColor: string;

  // Navbar
  navbarBg: string;
  navbarBorderColor: string;
  navbarBoxShadow: string;
  navbarLogoColor: string;
  navbarLogoHoverColor: string;
  navbarMobileMenuButtonColor: string;
  navbarMobileMenuButtonHoverBg: string;

  // Policy Pages
  policyHeadingColor: string;
  policyTextColor: string;

  // Editor Toolbar
  editorToolbarBg: string;
  editorToolbarBorderColor: string;
  editorToolbarDividerColor: string;
  editorToolbarActiveBg: string;
  editorToolbarActiveColor: string;

  // Dialog Header
  dialogHeaderBg: string;
  dialogHeaderBorderColor: string;
  dialogHeaderTextColor: string;
  dialogHeaderIconBg: string;
  dialogCloseButtonColor: string;
  dialogCloseButtonHoverColor: string;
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
