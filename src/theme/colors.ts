/**
 * Wryterio Theme Colors
 *
 * This file contains all the color definitions used throughout the application.
 * Any color changes should be made here to ensure consistency across all pages.
 */
import { ThemeAnimations, ThemeColors, ThemeConfig, ThemeElementStyles } from '@/models';

import { alphaColors, elementStyles, gradients, tokens } from './tokens';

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
  bgColor: tokens.dark.background.primary,
  contentBgColor: tokens.dark.background.content,
  editorBgColor: tokens.dark.background.editor,
  sidebarBg: tokens.dark.background.sidebar,
  headerBg: tokens.dark.background.header,
  subHeaderBg: tokens.dark.background.subHeader,

  // Border colors
  borderColor: tokens.dark.border.primary,

  // Input fields
  inputBg: tokens.dark.component.input.bg,
  textareaHoverBg: tokens.dark.component.input.textareaHoverBg,
  inputBorderColor: tokens.dark.border.input,
  inputFocusBorderColor: tokens.dark.action.primary,
  inputPlaceholderColor: tokens.dark.text.muted,
  inputOutlineColor: tokens.dark.component.input.outlineColor,
  inputBoxShadow: tokens.dark.component.input.boxShadow,

  // Accent colors
  accentColor: tokens.dark.action.primary,
  accentHoverColor: tokens.dark.action.primaryHover,
  accentActiveColor: tokens.dark.action.primaryActive,

  // Secondary accent
  secondaryAccent: tokens.dark.action.secondary,
  secondaryAccentHover: tokens.dark.action.secondaryHover,

  // Text colors
  headingColor: tokens.dark.text.primary,
  textColor: tokens.dark.text.secondary,
  mutedTextColor: tokens.dark.text.muted,
  footerHeadingColor: tokens.dark.text.footerHeading,
  footerTextColor: tokens.dark.text.footer,
  taglineColor: tokens.dark.text.secondary,
  taglineShadow: '0 2px 5px rgba(0,0,0,0.5)',

  // Active states
  activeItemBg: alphaColors.activeItem.dark,
  activeItemHoverBg: alphaColors.activeItem.darkHover,
  inactiveItemHoverBg: 'rgba(90, 90, 90, 0.1)',

  // Gradients
  titleGradient: gradients.tealCyan,
  accentGradient: gradients.tealTransparent,
  activeIndicatorGradient: gradients.tealCyanVertical,
  chapterIndicatorGradient: 'linear(to-r, teal.400, cyan.600)',
  backgroundOverlayGradient: gradients.darkOverlay,
  footerGradient: gradients.darkFooter,

  // Icon colors
  iconColor: tokens.dark.component.featureIcon.color,
  featureIconBg: tokens.dark.component.featureIcon.bg,

  // Button
  primaryButtonBg: tokens.dark.component.primaryButton.bg,
  primaryButtonHoverBg: tokens.dark.component.primaryButton.hoverBg,
  primaryButtonActiveBg: tokens.dark.component.primaryButton.activeBg,
  primaryButtonBorder: tokens.dark.component.primaryButton.border,
  primaryButtonHoverBorder: tokens.dark.component.primaryButton.hoverBorder,
  primaryButtonColor: tokens.dark.component.primaryButton.color,

  // Overlay colors
  overlayBg: tokens.dark.component.overlay.bg,
  overlayHoverBg: tokens.dark.component.overlay.hoverBg,
  scrollbarThumbBg: tokens.dark.component.overlay.scrollbarThumb,

  // Footer
  footerBg: tokens.dark.component.footer.bg,
  footerBorderColor: tokens.dark.component.footer.borderColor,
  footerDividerColor: tokens.dark.component.footer.dividerColor,

  // Editor elements
  wordCountBg: alphaColors.dark[10],
  editorContainerBg: alphaColors.editorBg.dark,

  // Tab elements
  activeTabColor: tokens.dark.component.tab.active,
  inactiveTabColor: tokens.dark.component.tab.inactive,
  tabHoverBg: tokens.dark.component.tab.hover,
  tabScrollbarThumbBg: alphaColors.light[20],
  tabScrollbarColor: 'rgba(255, 255, 255, 0.2) transparent',
  tabIndicatorColor: tokens.dark.component.tab.indicator,
  tabActiveBg: tokens.dark.component.tab.activeBg,
  closeButtonHoverBg: tokens.dark.component.tab.closeHover,

  // Card/Item elements
  cardActiveBg: tokens.dark.component.card.activeBg,
  cardActiveHoverBg: tokens.dark.component.card.activeHoverBg,
  cardActiveColor: tokens.dark.component.card.activeColor,
  cardIconColor: tokens.dark.component.card.icon,
  cardActiveIconColor: tokens.dark.component.card.activeIcon,
  cardBoxShadow: tokens.dark.component.card.boxShadow,
  deleteButtonHoverBg: tokens.dark.component.button.delete.hover,
  deleteButtonColor: tokens.dark.component.button.delete.color,
  expandButtonHoverBg: tokens.dark.component.button.expand.hover,

  // Sortable items
  sortableItemActiveBg: tokens.dark.component.sortable.activeBg,
  sortableItemActiveHoverBg: tokens.dark.component.sortable.activeHoverBg,
  sortableItemInactiveHoverBg: tokens.dark.component.sortable.inactiveHoverBg,
  sortableItemActiveColor: tokens.dark.component.sortable.activeColor,

  // Sidebar item elements
  sidebarItemActiveBg: tokens.dark.component.sidebar.activeBg,
  sidebarItemActiveHoverBg: tokens.dark.component.sidebar.activeHoverBg,
  sidebarItemInactiveHoverBg: tokens.dark.component.sidebar.inactiveHoverBg,
  sidebarItemActiveColor: tokens.dark.component.sidebar.activeColor,
  sidebarItemExpandedLineBg: tokens.dark.component.sidebar.expandedLineBg,
  sidebarItemActiveIndicatorShadow: tokens.dark.component.sidebar.activeIndicatorShadow,

  // Pricing Dialog
  pricingHeaderBg: tokens.dark.component.dialog.pricing.headerBg,
  pricingHeaderColor: tokens.dark.component.dialog.pricing.headerColor,
  freePlanBg: tokens.dark.component.dialog.pricing.freePlanBg,
  freePlanHeadingColor: tokens.dark.component.dialog.pricing.freePlanHeadingColor,
  premiumPlanBg: tokens.dark.component.dialog.pricing.premiumPlanBg,
  premiumPlanBorderColor: tokens.dark.component.dialog.pricing.premiumPlanBorderColor,
  premiumPlanTagBg: tokens.dark.component.dialog.pricing.premiumPlanTagBg,
  premiumPlanHeadingColor: tokens.dark.component.dialog.pricing.premiumPlanHeadingColor,
  premiumPlanTextColor: tokens.dark.component.dialog.pricing.premiumPlanTextColor,
  premiumPlanPriceColor: tokens.dark.component.dialog.pricing.premiumPlanPriceColor,
  premiumPlanDisclaimerColor: tokens.dark.component.dialog.pricing.premiumPlanDisclaimerColor,
  upgradeButtonGradient: gradients.blue,
  upgradeButtonHoverGradient: gradients.blueHover,
  upgradeButtonActiveGradient: gradients.blueActive,

  // Title Link
  titleLinkColor: tokens.dark.component.titleLink.color,
  titleLinkShadow: tokens.dark.component.titleLink.shadow,
  titleLinkUnderlineBg: tokens.dark.component.titleLink.underlineBg,
  titleLinkUnderlineShadow: tokens.dark.component.titleLink.underlineShadow,

  // Section Heading
  sectionHeadingColor: tokens.dark.component.sectionHeading.color,
  sectionHeadingShadow: tokens.dark.component.sectionHeading.shadow,
  sectionHeadingDecorBg: tokens.dark.component.sectionHeading.decorBg,
  sectionHeadingDecorShadow: tokens.dark.component.sectionHeading.decorShadow,

  // Dialog Action Button
  dialogPrimaryBg: tokens.dark.component.dialog.action.primary.bg,
  dialogPrimaryHoverBg: tokens.dark.component.dialog.action.primary.hoverBg,
  dialogPrimaryActiveBg: tokens.dark.component.dialog.action.primary.activeBg,
  dialogPrimaryBoxShadow: tokens.dark.component.dialog.action.primary.boxShadow,
  dialogSecondaryBg: tokens.dark.component.dialog.action.secondary.bg,
  dialogSecondaryHoverBg: tokens.dark.component.dialog.action.secondary.hoverBg,
  dialogSecondaryColor: tokens.dark.component.dialog.action.secondary.color,
  dialogDangerBg: tokens.dark.component.dialog.action.danger.bg,
  dialogDangerHoverBg: tokens.dark.component.dialog.action.danger.hoverBg,
  dialogDangerActiveBg: tokens.dark.component.dialog.action.danger.activeBg,
  dialogDangerBoxShadow: tokens.dark.component.dialog.action.danger.boxShadow,

  // Auth Pages
  authErrorBg: tokens.dark.component.auth.errorBg,
  authErrorColor: tokens.dark.component.auth.errorColor,
  authDividerBg: tokens.dark.component.auth.dividerBg,
  authDividerColor: tokens.dark.component.auth.dividerColor,
  authDeleteWarningBg: tokens.dark.component.auth.deleteWarningBg,
  authDeleteWarningColor: tokens.dark.component.auth.deleteWarningColor,
  authDeleteWarningBorder: tokens.dark.component.auth.deleteWarningBorder,

  // Danger mode
  dangerBg: tokens.dark.component.danger.bg,
  dangerBorderColor: tokens.dark.component.danger.borderColor,
  dangerIconBg: tokens.dark.component.danger.iconBg,
  dangerIconColor: tokens.dark.component.danger.iconColor,
  dangerHeadingColor: tokens.dark.component.danger.headingColor,
  dangerTextColor: tokens.dark.component.danger.textColor,
  dangerHighlightBg: tokens.dark.component.danger.highlightBg,
  dangerHighlightBorderColor: tokens.dark.component.danger.highlightBorderColor,
  dangerButtonBg: tokens.dark.component.danger.buttonBg,
  dangerButtonHoverBg: tokens.dark.component.danger.buttonHoverBg,
  dangerButtonActiveBg: tokens.dark.component.danger.buttonActiveBg,
  dangerButtonShadow: tokens.dark.component.danger.buttonShadow,
  dangerToggleBg: tokens.dark.component.danger.toggleBg,

  // Tiptap editor
  editorTextColor: tokens.dark.component.tiptap.textColor,
  editorBlockquoteBorderColor: tokens.dark.component.tiptap.blockquoteBorderColor,
  editorBlockquoteTextColor: tokens.dark.component.tiptap.blockquoteTextColor,
  editorCodeBlockBg: tokens.dark.component.tiptap.codeBlockBg,
  editorCodeBlockColor: tokens.dark.component.tiptap.codeBlockColor,
  editorCodeInlineBg: tokens.dark.component.tiptap.codeInlineBg,
  editorPlaceholderColor: tokens.dark.component.tiptap.placeholderColor,
  editorHrColor: tokens.dark.component.tiptap.hrColor,

  // Icons
  iconBg: tokens.dark.component.icon.bg,

  // Section headings
  sectionHeadingBorderColor: tokens.dark.component.sectionHeading.borderColor,
  sectionHeadingHoverBg: tokens.dark.component.sectionHeading.hoverBg,

  // Alerts
  alertSuccessBg: tokens.dark.component.alert.success.bg,
  alertSuccessBorderColor: tokens.dark.component.alert.success.borderColor,
  alertSuccessIconColor: tokens.dark.component.alert.success.iconColor,
  alertSuccessIconBg: tokens.dark.component.alert.success.iconBg,
  alertErrorBg: tokens.dark.component.alert.error.bg,
  alertErrorBorderColor: tokens.dark.component.alert.error.borderColor,
  alertErrorIconColor: tokens.dark.component.alert.error.iconColor,
  alertErrorIconBg: tokens.dark.component.alert.error.iconBg,
  alertWarningBg: tokens.dark.component.alert.warning.bg,
  alertWarningBorderColor: tokens.dark.component.alert.warning.borderColor,
  alertWarningIconColor: tokens.dark.component.alert.warning.iconColor,
  alertWarningIconBg: tokens.dark.component.alert.warning.iconBg,
  alertInfoBg: tokens.dark.component.alert.info.bg,
  alertInfoBorderColor: tokens.dark.component.alert.info.borderColor,
  alertInfoIconColor: tokens.dark.component.alert.info.iconColor,
  alertInfoIconBg: tokens.dark.component.alert.info.iconBg,
  alertBoxShadowDark: tokens.dark.component.alert.boxShadow.dark,
  alertBoxShadowLight: tokens.dark.component.alert.boxShadow.light,

  // ColorMode Button
  colorModeButtonHoverBorderColor: tokens.dark.component.colorMode.hoverBorderColor,
  colorModeButtonHoverBg: tokens.dark.component.colorMode.hoverBg,
  colorModeButtonIconColor: tokens.dark.component.colorMode.iconColor,
  colorModeButtonTextColor: tokens.dark.component.colorMode.textColor,

  // Cookie Banner
  cookieBannerBg: tokens.dark.component.cookieBanner.bg,
  cookieBannerBorderColor: tokens.dark.component.cookieBanner.borderColor,
  cookieBannerLinkColor: tokens.dark.component.cookieBanner.linkColor,
  cookieBannerRejectButtonBorderColor: tokens.dark.component.cookieBanner.rejectButton.borderColor,
  cookieBannerRejectButtonColor: tokens.dark.component.cookieBanner.rejectButton.color,
  cookieBannerRejectButtonHoverBg: tokens.dark.component.cookieBanner.rejectButton.hoverBg,
  cookieBannerRejectButtonHoverBorderColor:
    tokens.dark.component.cookieBanner.rejectButton.hoverBorderColor,

  // Navbar
  navbarBg: tokens.dark.component.navbar.bg,
  navbarBorderColor: tokens.dark.component.navbar.borderColor,
  navbarBoxShadow: tokens.dark.component.navbar.boxShadow,
  navbarLogoColor: tokens.dark.component.navbar.logoColor,
  navbarLogoHoverColor: tokens.dark.component.navbar.logoHoverColor,
  navbarMobileMenuButtonColor: tokens.dark.component.navbar.mobileMenuButtonColor,
  navbarMobileMenuButtonHoverBg: tokens.dark.component.navbar.mobileMenuButtonHoverBg,

  // Policy Pages
  policyHeadingColor: tokens.dark.component.policy.headingColor,
  policyTextColor: tokens.dark.component.policy.textColor,

  // Editor Toolbar
  editorToolbarBg: tokens.dark.component.editorToolbar.bg,
  editorToolbarBorderColor: tokens.dark.component.editorToolbar.borderColor,
  editorToolbarDividerColor: tokens.dark.component.editorToolbar.dividerColor,
  editorToolbarActiveBg: tokens.dark.component.editorToolbar.activeBg,
  editorToolbarActiveColor: tokens.dark.component.editorToolbar.activeColor,

  // Dialog Header
  dialogHeaderBg: tokens.dark.component.dialog.header.bg,
  dialogHeaderBorderColor: tokens.dark.component.dialog.header.borderColor,
  dialogHeaderTextColor: tokens.dark.component.dialog.header.textColor,
  dialogHeaderIconBg: tokens.dark.component.dialog.header.iconBg,
  dialogCloseButtonColor: tokens.dark.component.dialog.header.closeColor,
  dialogCloseButtonHoverColor: tokens.dark.component.dialog.header.closeHoverColor,
};

// Light theme colors - significantly lighter
export const lightColors: ThemeColors = {
  // Background colors
  bgColor: tokens.light.background.primary,
  contentBgColor: tokens.light.background.content,
  editorBgColor: tokens.light.background.editor,
  sidebarBg: tokens.light.background.sidebar,
  headerBg: tokens.light.background.header,
  subHeaderBg: tokens.light.background.subHeader,

  // Border colors
  borderColor: tokens.light.border.primary,

  // Input fields
  inputBg: tokens.light.component.input.bg,
  textareaHoverBg: tokens.light.component.input.textareaHoverBg,
  inputBorderColor: tokens.light.border.input,
  inputFocusBorderColor: tokens.light.action.primary,
  inputPlaceholderColor: tokens.light.text.muted,
  inputOutlineColor: tokens.light.component.input.outlineColor,
  inputBoxShadow: tokens.light.component.input.boxShadow,

  // Accent colors
  accentColor: tokens.light.action.primary,
  accentHoverColor: tokens.light.action.primaryHover,
  accentActiveColor: tokens.light.action.primaryActive,

  // Secondary accent
  secondaryAccent: tokens.light.action.secondary,
  secondaryAccentHover: tokens.light.action.secondaryHover,

  // Text colors
  headingColor: '#0f172a', // Special color, keeping as is
  textColor: tokens.light.text.secondary,
  mutedTextColor: tokens.light.text.muted,
  footerHeadingColor: tokens.light.text.footerHeading,
  footerTextColor: tokens.light.text.footer,
  taglineColor: 'rgba(50, 80, 110, 0.85)',
  taglineShadow: '0 1px 3px rgba(0,0,0,0.15)',

  // Active states
  activeItemBg: alphaColors.activeItem.light,
  activeItemHoverBg: alphaColors.activeItem.lightHover,
  inactiveItemHoverBg: 'rgba(240, 249, 255, 0.8)',

  // Gradients
  titleGradient: gradients.tealCyanLight,
  accentGradient: gradients.tealTransparent,
  activeIndicatorGradient: gradients.tealCyanVertical,
  chapterIndicatorGradient: 'linear(to-r, teal.400, cyan.500)',
  backgroundOverlayGradient: gradients.lightOverlay,
  footerGradient: gradients.lightFooter,

  // Icon colors
  iconColor: tokens.light.component.featureIcon.color,
  featureIconBg: tokens.light.component.featureIcon.bg,

  // Button
  primaryButtonBg: tokens.light.component.primaryButton.bg,
  primaryButtonHoverBg: tokens.light.component.primaryButton.hoverBg,
  primaryButtonActiveBg: tokens.light.component.primaryButton.activeBg,
  primaryButtonBorder: tokens.light.component.primaryButton.border,
  primaryButtonHoverBorder: tokens.light.component.primaryButton.hoverBorder,
  primaryButtonColor: tokens.light.component.primaryButton.color,

  // Overlay colors
  overlayBg: tokens.light.component.overlay.bg,
  overlayHoverBg: tokens.light.component.overlay.hoverBg,
  scrollbarThumbBg: tokens.light.component.overlay.scrollbarThumb,

  // Footer
  footerBg: tokens.light.component.footer.bg,
  footerBorderColor: tokens.light.component.footer.borderColor,
  footerDividerColor: tokens.light.component.footer.dividerColor,

  // Editor elements
  wordCountBg: alphaColors.dark[10],
  editorContainerBg: alphaColors.editorBg.light,

  // Tab elements
  activeTabColor: tokens.light.component.tab.active,
  inactiveTabColor: tokens.light.component.tab.inactive,
  tabHoverBg: tokens.light.component.tab.hover,
  tabScrollbarThumbBg: alphaColors.dark[20],
  tabScrollbarColor: 'rgba(0, 0, 0, 0.2) transparent',
  tabIndicatorColor: tokens.light.component.tab.indicator,
  tabActiveBg: tokens.light.component.tab.activeBg,
  closeButtonHoverBg: tokens.light.component.tab.closeHover,

  // Card/Item elements
  cardActiveBg: tokens.light.component.card.activeBg,
  cardActiveHoverBg: tokens.light.component.card.activeHoverBg,
  cardActiveColor: tokens.light.component.card.activeColor,
  cardIconColor: tokens.light.component.card.icon,
  cardActiveIconColor: tokens.light.component.card.activeIcon,
  cardBoxShadow: tokens.light.component.card.boxShadow,
  deleteButtonHoverBg: tokens.light.component.button.delete.hover,
  deleteButtonColor: tokens.light.component.button.delete.color,
  expandButtonHoverBg: tokens.light.component.button.expand.hover,

  // Sortable items
  sortableItemActiveBg: tokens.light.component.sortable.activeBg,
  sortableItemActiveHoverBg: tokens.light.component.sortable.activeHoverBg,
  sortableItemInactiveHoverBg: tokens.light.component.sortable.inactiveHoverBg,
  sortableItemActiveColor: tokens.light.component.sortable.activeColor,

  // Sidebar item elements
  sidebarItemActiveBg: tokens.light.component.sidebar.activeBg,
  sidebarItemActiveHoverBg: tokens.light.component.sidebar.activeHoverBg,
  sidebarItemInactiveHoverBg: tokens.light.component.sidebar.inactiveHoverBg,
  sidebarItemActiveColor: tokens.light.component.sidebar.activeColor,
  sidebarItemExpandedLineBg: tokens.light.component.sidebar.expandedLineBg,
  sidebarItemActiveIndicatorShadow: tokens.light.component.sidebar.activeIndicatorShadow,

  // Pricing Dialog
  pricingHeaderBg: tokens.light.component.dialog.pricing.headerBg,
  pricingHeaderColor: tokens.light.component.dialog.pricing.headerColor,
  freePlanBg: tokens.light.component.dialog.pricing.freePlanBg,
  freePlanHeadingColor: tokens.light.component.dialog.pricing.freePlanHeadingColor,
  premiumPlanBg: tokens.light.component.dialog.pricing.premiumPlanBg,
  premiumPlanBorderColor: tokens.light.component.dialog.pricing.premiumPlanBorderColor,
  premiumPlanTagBg: tokens.light.component.dialog.pricing.premiumPlanTagBg,
  premiumPlanHeadingColor: tokens.light.component.dialog.pricing.premiumPlanHeadingColor,
  premiumPlanTextColor: tokens.light.component.dialog.pricing.premiumPlanTextColor,
  premiumPlanPriceColor: tokens.light.component.dialog.pricing.premiumPlanPriceColor,
  premiumPlanDisclaimerColor: tokens.light.component.dialog.pricing.premiumPlanDisclaimerColor,
  upgradeButtonGradient: gradients.blue,
  upgradeButtonHoverGradient: gradients.blueHover,
  upgradeButtonActiveGradient: gradients.blueActive,

  // Title Link
  titleLinkColor: tokens.light.component.titleLink.color,
  titleLinkShadow: tokens.light.component.titleLink.shadow,
  titleLinkUnderlineBg: tokens.light.component.titleLink.underlineBg,
  titleLinkUnderlineShadow: tokens.light.component.titleLink.underlineShadow,

  // Section Heading
  sectionHeadingColor: tokens.light.component.sectionHeading.color,
  sectionHeadingShadow: tokens.light.component.sectionHeading.shadow,
  sectionHeadingDecorBg: tokens.light.component.sectionHeading.decorBg,
  sectionHeadingDecorShadow: tokens.light.component.sectionHeading.decorShadow,

  // Dialog Action Button
  dialogPrimaryBg: tokens.light.component.dialog.action.primary.bg,
  dialogPrimaryHoverBg: tokens.light.component.dialog.action.primary.hoverBg,
  dialogPrimaryActiveBg: tokens.light.component.dialog.action.primary.activeBg,
  dialogPrimaryBoxShadow: tokens.light.component.dialog.action.primary.boxShadow,
  dialogSecondaryBg: tokens.light.component.dialog.action.secondary.bg,
  dialogSecondaryHoverBg: tokens.light.component.dialog.action.secondary.hoverBg,
  dialogSecondaryColor: tokens.light.component.dialog.action.secondary.color,
  dialogDangerBg: tokens.light.component.dialog.action.danger.bg,
  dialogDangerHoverBg: tokens.light.component.dialog.action.danger.hoverBg,
  dialogDangerActiveBg: tokens.light.component.dialog.action.danger.activeBg,
  dialogDangerBoxShadow: tokens.light.component.dialog.action.danger.boxShadow,

  // Auth Pages
  authErrorBg: tokens.light.component.auth.errorBg,
  authErrorColor: tokens.light.component.auth.errorColor,
  authDividerBg: tokens.light.component.auth.dividerBg,
  authDividerColor: tokens.light.component.auth.dividerColor,
  authDeleteWarningBg: tokens.light.component.auth.deleteWarningBg,
  authDeleteWarningColor: tokens.light.component.auth.deleteWarningColor,
  authDeleteWarningBorder: tokens.light.component.auth.deleteWarningBorder,

  // Danger mode
  dangerBg: tokens.light.component.danger.bg,
  dangerBorderColor: tokens.light.component.danger.borderColor,
  dangerIconBg: tokens.light.component.danger.iconBg,
  dangerIconColor: tokens.light.component.danger.iconColor,
  dangerHeadingColor: tokens.light.component.danger.headingColor,
  dangerTextColor: tokens.light.component.danger.textColor,
  dangerHighlightBg: tokens.light.component.danger.highlightBg,
  dangerHighlightBorderColor: tokens.light.component.danger.highlightBorderColor,
  dangerButtonBg: tokens.light.component.danger.buttonBg,
  dangerButtonHoverBg: tokens.light.component.danger.buttonHoverBg,
  dangerButtonActiveBg: tokens.light.component.danger.buttonActiveBg,
  dangerButtonShadow: tokens.light.component.danger.buttonShadow,
  dangerToggleBg: tokens.light.component.danger.toggleBg,

  // Tiptap editor
  editorTextColor: tokens.light.component.tiptap.textColor,
  editorBlockquoteBorderColor: tokens.light.component.tiptap.blockquoteBorderColor,
  editorBlockquoteTextColor: tokens.light.component.tiptap.blockquoteTextColor,
  editorCodeBlockBg: tokens.light.component.tiptap.codeBlockBg,
  editorCodeBlockColor: tokens.light.component.tiptap.codeBlockColor,
  editorCodeInlineBg: tokens.light.component.tiptap.codeInlineBg,
  editorPlaceholderColor: tokens.light.component.tiptap.placeholderColor,
  editorHrColor: tokens.light.component.tiptap.hrColor,

  // Icons
  iconBg: tokens.light.component.icon.bg,

  // Section headings
  sectionHeadingBorderColor: tokens.light.component.sectionHeading.borderColor,
  sectionHeadingHoverBg: tokens.light.component.sectionHeading.hoverBg,

  // Alerts
  alertSuccessBg: tokens.light.component.alert.success.bg,
  alertSuccessBorderColor: tokens.light.component.alert.success.borderColor,
  alertSuccessIconColor: tokens.light.component.alert.success.iconColor,
  alertSuccessIconBg: tokens.light.component.alert.success.iconBg,
  alertErrorBg: tokens.light.component.alert.error.bg,
  alertErrorBorderColor: tokens.light.component.alert.error.borderColor,
  alertErrorIconColor: tokens.light.component.alert.error.iconColor,
  alertErrorIconBg: tokens.light.component.alert.error.iconBg,
  alertWarningBg: tokens.light.component.alert.warning.bg,
  alertWarningBorderColor: tokens.light.component.alert.warning.borderColor,
  alertWarningIconColor: tokens.light.component.alert.warning.iconColor,
  alertWarningIconBg: tokens.light.component.alert.warning.iconBg,
  alertInfoBg: tokens.light.component.alert.info.bg,
  alertInfoBorderColor: tokens.light.component.alert.info.borderColor,
  alertInfoIconColor: tokens.light.component.alert.info.iconColor,
  alertInfoIconBg: tokens.light.component.alert.info.iconBg,
  alertBoxShadowDark: tokens.light.component.alert.boxShadow.dark,
  alertBoxShadowLight: tokens.light.component.alert.boxShadow.light,

  // ColorMode Button
  colorModeButtonHoverBorderColor: tokens.light.component.colorMode.hoverBorderColor,
  colorModeButtonHoverBg: tokens.light.component.colorMode.hoverBg,
  colorModeButtonIconColor: tokens.light.component.colorMode.iconColor,
  colorModeButtonTextColor: tokens.light.component.colorMode.textColor,

  // Cookie Banner
  cookieBannerBg: tokens.light.component.cookieBanner.bg,
  cookieBannerBorderColor: tokens.light.component.cookieBanner.borderColor,
  cookieBannerLinkColor: tokens.light.component.cookieBanner.linkColor,
  cookieBannerRejectButtonBorderColor: tokens.light.component.cookieBanner.rejectButton.borderColor,
  cookieBannerRejectButtonColor: tokens.light.component.cookieBanner.rejectButton.color,
  cookieBannerRejectButtonHoverBg: tokens.light.component.cookieBanner.rejectButton.hoverBg,
  cookieBannerRejectButtonHoverBorderColor:
    tokens.light.component.cookieBanner.rejectButton.hoverBorderColor,

  // Navbar
  navbarBg: tokens.light.component.navbar.bg,
  navbarBorderColor: tokens.light.component.navbar.borderColor,
  navbarBoxShadow: tokens.light.component.navbar.boxShadow,
  navbarLogoColor: tokens.light.component.navbar.logoColor,
  navbarLogoHoverColor: tokens.light.component.navbar.logoHoverColor,
  navbarMobileMenuButtonColor: tokens.light.component.navbar.mobileMenuButtonColor,
  navbarMobileMenuButtonHoverBg: tokens.light.component.navbar.mobileMenuButtonHoverBg,

  // Policy Pages
  policyHeadingColor: tokens.light.component.policy.headingColor,
  policyTextColor: tokens.light.component.policy.textColor,

  // Editor Toolbar
  editorToolbarBg: tokens.light.component.editorToolbar.bg,
  editorToolbarBorderColor: tokens.light.component.editorToolbar.borderColor,
  editorToolbarDividerColor: tokens.light.component.editorToolbar.dividerColor,
  editorToolbarActiveBg: tokens.light.component.editorToolbar.activeBg,
  editorToolbarActiveColor: tokens.light.component.editorToolbar.activeColor,

  // Dialog Header
  dialogHeaderBg: tokens.light.component.dialog.header.bg,
  dialogHeaderBorderColor: tokens.light.component.dialog.header.borderColor,
  dialogHeaderTextColor: tokens.light.component.dialog.header.textColor,
  dialogHeaderIconBg: tokens.light.component.dialog.header.iconBg,
  dialogCloseButtonColor: tokens.light.component.dialog.header.closeColor,
  dialogCloseButtonHoverColor: tokens.light.component.dialog.header.closeHoverColor,
};

// Dark theme element-specific styling
export const darkElementStyles: ThemeElementStyles = {
  // Common gradients
  backgroundGradient: elementStyles.dark.gradient.background,
  headerGradient: elementStyles.dark.gradient.header,
  sidebarGradient: elementStyles.dark.gradient.sidebar,
  editorGradient: elementStyles.dark.gradient.editor,

  // Shadows
  buttonShadow: elementStyles.dark.shadow.button,
  boxShadowSm: elementStyles.dark.shadow.subtle,
  boxShadowMd: elementStyles.dark.shadow.medium,
  boxShadowLg: elementStyles.dark.shadow.strong,
  boxShadowXl: elementStyles.dark.shadow.strong,
  boxShadow2xl: elementStyles.dark.shadow.strong,
  editorShadow: elementStyles.dark.shadow.editor,
};

// Light theme element-specific styling
export const lightElementStyles: ThemeElementStyles = {
  // Common gradients - softer and more subtle
  backgroundGradient: elementStyles.light.gradient.background,
  headerGradient: elementStyles.light.gradient.header,
  sidebarGradient: elementStyles.light.gradient.sidebar,
  editorGradient: elementStyles.light.gradient.editor,

  // Shadows - more refined with less intensity
  buttonShadow: elementStyles.light.shadow.button,
  boxShadowSm: elementStyles.light.shadow.subtle,
  boxShadowMd: elementStyles.light.shadow.medium,
  boxShadowLg: elementStyles.light.shadow.strong,
  boxShadowXl: elementStyles.light.shadow.strong,
  boxShadow2xl: elementStyles.light.shadow.strong,
  editorShadow: elementStyles.light.shadow.editor,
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
