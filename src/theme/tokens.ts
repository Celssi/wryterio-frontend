/**
 * Design Tokens
 *
 * This file contains semantic tokens that define the core design language.
 * These tokens are more abstract than raw colors and help reduce redundancy.
 */

// Core palette - raw color values that serve as our color foundation
export const palette = {
  // Primary brand colors
  primary: {
    50: 'var(--chakra-colors-teal-50)',
    100: 'var(--chakra-colors-teal-100)',
    200: 'var(--chakra-colors-teal-200)',
    300: 'var(--chakra-colors-teal-300)',
    400: 'var(--chakra-colors-teal-400)',
    500: 'var(--chakra-colors-teal-500)',
    600: 'var(--chakra-colors-teal-600)',
    700: 'var(--chakra-colors-teal-700)',
    800: 'var(--chakra-colors-teal-800)',
    900: 'var(--chakra-colors-teal-900)',
  },

  // Secondary brand colors
  secondary: {
    50: 'var(--chakra-colors-cyan-50)',
    100: 'var(--chakra-colors-cyan-100)',
    200: 'var(--chakra-colors-cyan-200)',
    300: 'var(--chakra-colors-cyan-300)',
    400: 'var(--chakra-colors-cyan-400)',
    500: 'var(--chakra-colors-cyan-500)',
    600: 'var(--chakra-colors-cyan-600)',
    700: 'var(--chakra-colors-cyan-700)',
    800: 'var(--chakra-colors-cyan-800)',
    900: 'var(--chakra-colors-cyan-900)',
  },

  // Neutral colors for text, backgrounds, borders
  neutral: {
    50: 'var(--chakra-colors-gray-50)',
    100: 'var(--chakra-colors-gray-100)',
    200: 'var(--chakra-colors-gray-200)',
    300: 'var(--chakra-colors-gray-300)',
    400: 'var(--chakra-colors-gray-400)',
    500: 'var(--chakra-colors-gray-500)',
    600: 'var(--chakra-colors-gray-600)',
    700: 'var(--chakra-colors-gray-700)',
    800: 'var(--chakra-colors-gray-800)',
    900: 'var(--chakra-colors-gray-900)',
  },

  // Status colors
  status: {
    error: {
      light: 'var(--chakra-colors-red-50)',
      main: 'var(--chakra-colors-red-500)',
      dark: 'var(--chakra-colors-red-700)',
    },
    warning: {
      light: 'var(--chakra-colors-orange-50)',
      main: 'var(--chakra-colors-orange-500)',
      dark: 'var(--chakra-colors-orange-700)',
    },
    success: {
      light: 'var(--chakra-colors-green-50)',
      main: 'var(--chakra-colors-green-500)',
      dark: 'var(--chakra-colors-green-700)',
    },
    info: {
      light: 'var(--chakra-colors-blue-50)',
      main: 'var(--chakra-colors-blue-500)',
      dark: 'var(--chakra-colors-blue-700)',
    },
  },

  // Pure colors
  pure: {
    white: 'white',
    black: 'black',
  },
};

// Alpha color variants - used for overlays, backgrounds, etc.
export const alphaColors = {
  // Primary brand alpha
  primary: {
    5: 'rgba(20, 184, 166, 0.05)',
    10: 'rgba(20, 184, 166, 0.1)',
    20: 'rgba(20, 184, 166, 0.2)',
    30: 'rgba(79, 209, 197, 0.3)',
    50: 'rgba(79, 209, 197, 0.5)',
  },
  // Light alpha
  light: {
    5: 'rgba(255, 255, 255, 0.05)',
    10: 'rgba(255, 255, 255, 0.1)',
    20: 'rgba(255, 255, 255, 0.2)',
    30: 'rgba(255, 255, 255, 0.3)',
    50: 'rgba(255, 255, 255, 0.5)',
    80: 'rgba(255, 255, 255, 0.8)',
  },
  // Dark alpha
  dark: {
    5: 'rgba(0, 0, 0, 0.05)',
    10: 'rgba(0, 0, 0, 0.1)',
    20: 'rgba(0, 0, 0, 0.2)',
    30: 'rgba(0, 0, 0, 0.3)',
    50: 'rgba(0, 0, 0, 0.5)',
    70: 'rgba(0, 0, 0, 0.7)',
  },
  // Specific color combinations for UI elements
  editorBg: {
    dark: 'rgba(15, 23, 30, 0.7)',
    light: 'rgba(255, 255, 255, 0.9)',
  },
  activeItem: {
    dark: 'rgba(20, 120, 130, 0.5)',
    darkHover: 'rgba(20, 120, 130, 0.6)',
    light: 'rgba(49, 151, 149, 0.12)',
    lightHover: 'rgba(49, 151, 149, 0.2)',
  },
};

// Common gradients
export const gradients = {
  // Brand gradients
  tealCyan: 'linear(to-r, var(--chakra-colors-teal-400, var(--chakra-colors-cyan-400)',
  tealCyanLight: 'linear(to-r, var(--chakra-colors-teal-500, var(--chakra-colors-cyan-500)',
  tealTransparent: 'linear(to-r, var(--chakra-colors-teal-400, transparent)',
  tealCyanVertical: 'linear(to-b, var(--chakra-colors-teal-400, var(--chakra-colors-cyan-400)',

  // Action gradients
  blue: 'linear(to-r, var(--chakra-colors-blue-400), var(--chakra-colors-blue-500))',
  blueHover: 'linear(to-r, var(--chakra-colors-blue-500), var(--chakra-colors-blue-600))',
  blueActive: 'linear(to-r, var(--chakra-colors-blue-600), var(--chakra-colors-blue-700))',

  // Overlay gradients
  darkOverlay: 'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(10,10,20,0.75) 100%)',
  lightOverlay:
    'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(240,245,255,0.4) 50%, rgba(230,240,255,0.5) 100%)',

  // Background gradients
  darkFooter: 'linear-gradient(to bottom, rgba(20, 25, 35, 0.8) 0%, rgba(15, 20, 30, 0.9) 100%)',
  lightFooter:
    'linear-gradient(to bottom, rgba(240, 245, 250, 0.8) 0%, rgba(255, 255, 255, 0.9) 100%)',
};

// Types for shared component tokens
type TiptapTokens = {
  textColor: string;
  blockquoteBorderColor: string;
  blockquoteTextColor: string;
  codeBlockBg: string;
  codeBlockColor: string;
  codeInlineBg: string;
  placeholderColor: string;
  hrColor: string;
};

type CardTokens = {
  activeBg: string;
  activeHoverBg: string;
  activeColor: string;
  icon: string;
  activeIcon: string;
};

type OverlayTokens = {
  bg: string;
  hoverBg: string;
};

type DangerTokens = {
  bg: string;
  borderColor: string;
  headingColor: string;
  textColor: string;
  highlightBg: string;
  highlightBorderColor: string;
  buttonBg: string;
  buttonHoverBg: string;
  buttonActiveBg: string;
};

type AlertTokens = {
  success: {
    bg: string;
    borderColor: string;
    iconColor: string;
    iconBg: string;
  };
  error: {
    bg: string;
    borderColor: string;
    iconColor: string;
    iconBg: string;
  };
  warning: {
    bg: string;
    borderColor: string;
    iconColor: string;
    iconBg: string;
  };
  info: {
    bg: string;
    borderColor: string;
    iconColor: string;
    iconBg: string;
  };
  boxShadow: {
    dark: string;
    light: string;
  };
};

type DialogTokens = {
  action: {
    primary: {
      boxShadow: string;
    };
    danger: {
      boxShadow: string;
    };
  };
  header: {
    iconBg: string;
    closeColor: string;
    closeHoverColor: string;
  };
  pricing: {
    headerBg: string;
    headerColor: string;
    freePlanBg: string;
    freePlanHeadingColor: string;
    premiumPlanBg: string;
    premiumPlanBorderColor: string;
    premiumPlanTagBg: string;
    premiumPlanHeadingColor: string;
    premiumPlanTextColor: string;
    premiumPlanPriceColor: string;
    premiumPlanDisclaimerColor: string;
  };
};

type SharedComponentTokens = {
  alert: AlertTokens;
  dialog: DialogTokens;
  danger: {
    light: DangerTokens;
    dark: DangerTokens;
    iconBg: string;
    iconColor: string;
    buttonShadow: string;
    toggleBg: string;
  };
  primaryButton: {
    color: string;
  };
  footer: {
    dividerColor: string;
  };
  editorToolbar: {
    dividerColor: string;
    activeBg: string;
    activeColor: string;
  };
  policy: {
    textColor: string;
  };
  featureIcon: {
    bg: string;
  };
  icon: {
    bg: string;
  };
  overlay: {
    light: OverlayTokens;
    dark: OverlayTokens;
    scrollbarThumb: string;
  };
  button: {
    delete: {
      hover: string;
    };
    expand: {
      hover: string;
    };
  };
  card: {
    light: CardTokens;
    dark: CardTokens;
    boxShadow: string;
  };
  sortable: {
    activeBg: string;
    activeHoverBg: string;
    inactiveHoverBg: string;
    activeColor: string;
  };
  sidebar: {
    activeBg: string;
    activeHoverBg: string;
    inactiveHoverBg: string;
    activeColor: string;
    expandedLineBg: string;
    activeIndicatorShadow: string;
  };
  tab: {
    activeBg: string;
    closeHover: string;
  };
  titleLink: {
    underlineBg: string;
    underlineShadow: string;
  };
  sectionHeading: {
    decorBg: string;
    decorShadow: string;
    hoverBg: string;
  };
  auth: {
    errorColor: string;
    dividerColor: string;
    deleteWarningColor: string;
    deleteWarningBorder: string;
  };
  cookieBanner: {
    rejectButton: {
      hoverBorderColor: string;
    };
  };
  colorMode: {
    hoverBorderColor: string;
    hoverBg: string;
    iconColor: string;
    textColor: string;
  };
  navbar: {
    logoHoverColor: string;
    mobileMenuButtonHoverBg: string;
  };
  tiptap: {
    light: TiptapTokens;
    dark: TiptapTokens;
  };
  shadow: {
    subtle: {
      light: string;
      dark: string;
    };
    medium: {
      light: string;
      dark: string;
    };
    strong: {
      light: string;
      dark: string;
    };
  };
  gradient: {
    light: {
      background: string;
      header: string;
      sidebar: string;
      editor: string;
    };
    dark: {
      background: string;
      header: string;
      sidebar: string;
      editor: string;
    };
  };
  hover: {
    light: string;
    dark: string;
  };
  active: {
    light: string;
    dark: string;
  };
  input: {
    boxShadow: string;
    light: {
      bg: string;
      hoverBg: string;
      outlineColor: string;
    };
    dark: {
      bg: string;
      hoverBg: string;
      outlineColor: string;
    };
  };
};

// Shared component tokens
const sharedComponentTokens: SharedComponentTokens = {
  alert: {
    success: {
      bg: 'rgba(47, 133, 90, 0.8)',
      borderColor: palette.status.success.main,
      iconColor: palette.status.success.main,
      iconBg: 'rgba(47, 133, 90, 0.2)',
    },
    error: {
      bg: 'rgba(229, 62, 62, 0.8)',
      borderColor: palette.status.error.main,
      iconColor: palette.status.error.main,
      iconBg: 'rgba(229, 62, 62, 0.2)',
    },
    warning: {
      bg: 'rgba(221, 107, 32, 0.8)',
      borderColor: palette.status.warning.main,
      iconColor: palette.status.warning.main,
      iconBg: 'rgba(221, 107, 32, 0.2)',
    },
    info: {
      bg: 'rgba(49, 130, 206, 0.8)',
      borderColor: palette.status.info.main,
      iconColor: palette.status.info.main,
      iconBg: 'rgba(49, 130, 206, 0.2)',
    },
    boxShadow: {
      dark: '0 4px 12px rgba(0, 0, 0, 0.3)',
      light: '0 4px 12px rgba(0, 0, 0, 0.1)',
    },
  },
  dialog: {
    action: {
      primary: {
        boxShadow: '0 1px 3px rgba(74, 144, 226, 0.15)',
      },
      danger: {
        boxShadow: '0 1px 3px rgba(254, 178, 178, 0.15)',
      },
    },
    header: {
      iconBg: palette.status.info.main,
      closeColor: palette.neutral[600],
      closeHoverColor: palette.neutral[900],
    },
    pricing: {
      headerBg: palette.status.info.light,
      headerColor: palette.status.info.dark,
      freePlanBg: palette.pure.white,
      freePlanHeadingColor: palette.neutral[700],
      premiumPlanBg: palette.status.info.light,
      premiumPlanBorderColor: palette.status.info.main,
      premiumPlanTagBg: palette.status.info.main,
      premiumPlanHeadingColor: palette.status.info.dark,
      premiumPlanTextColor: palette.status.info.dark,
      premiumPlanPriceColor: palette.status.info.dark,
      premiumPlanDisclaimerColor: palette.status.info.dark,
    },
  },
  danger: {
    light: {
      bg: palette.status.error.light,
      borderColor: palette.status.error.light,
      headingColor: palette.status.error.dark,
      textColor: palette.status.error.dark,
      highlightBg: palette.status.error.light,
      highlightBorderColor: palette.status.error.main,
      buttonBg: palette.status.error.main,
      buttonHoverBg: palette.status.error.light,
      buttonActiveBg: palette.status.error.main,
    },
    dark: {
      bg: palette.status.error.dark,
      borderColor: 'var(--chakra-colors-red-800)',
      headingColor: palette.pure.white,
      textColor: 'var(--chakra-colors-red-300)',
      highlightBg: 'rgba(229, 62, 62, 0.15)',
      highlightBorderColor: palette.status.error.main,
      buttonBg: 'var(--chakra-colors-red-600)',
      buttonHoverBg: palette.status.error.main,
      buttonActiveBg: 'var(--chakra-colors-red-600)',
    },
    iconBg: palette.status.error.main,
    iconColor: palette.pure.white,
    buttonShadow: '0 1px 3px rgba(254, 178, 178, 0.15)',
    toggleBg: '#4A5568',
  },
  primaryButton: {
    color: 'white',
  },
  footer: {
    dividerColor: palette.neutral[200],
  },
  editorToolbar: {
    dividerColor: palette.neutral[200],
    activeBg: 'rgba(49, 151, 149, 0.12)',
    activeColor: palette.primary[700],
  },
  policy: {
    textColor: palette.neutral[700],
  },
  featureIcon: {
    bg: alphaColors.primary[10],
  },
  icon: {
    bg: 'rgba(20, 184, 166, 0.1)',
  },
  overlay: {
    light: {
      bg: 'rgba(255, 255, 255, 0.2)',
      hoverBg: 'rgba(255, 255, 255, 0.3)',
    },
    dark: {
      bg: alphaColors.dark[20],
      hoverBg: alphaColors.dark[30],
    },
    scrollbarThumb: alphaColors.primary[30],
  },
  button: {
    delete: {
      hover: 'rgba(255, 0, 0, 0.1)',
    },
    expand: {
      hover: alphaColors.dark[5],
    },
  },
  card: {
    light: {
      activeBg: 'rgba(226, 232, 240, 0.8)',
      activeHoverBg: 'rgba(226, 232, 240, 0.9)',
      activeColor: palette.secondary[800],
      icon: palette.neutral[500],
      activeIcon: palette.secondary[700],
    },
    dark: {
      activeBg: 'rgba(45, 55, 72, 0.4)',
      activeHoverBg: 'rgba(45, 55, 72, 0.5)',
      activeColor: palette.secondary[100],
      icon: palette.neutral[500],
      activeIcon: palette.secondary[200],
    },
    boxShadow: 'inset 0 0 0 1px rgba(79, 209, 197, 0.3)',
  },
  sortable: {
    activeBg: 'rgba(226, 232, 240, 0.8)',
    activeHoverBg: 'rgba(226, 232, 240, 0.9)',
    inactiveHoverBg: 'rgba(237, 242, 247, 0.8)',
    activeColor: palette.primary[700],
  },
  sidebar: {
    activeBg: 'rgba(49, 151, 149, 0.1)',
    activeHoverBg: 'rgba(49, 151, 149, 0.2)',
    inactiveHoverBg: 'rgba(237, 242, 247, 0.8)',
    activeColor: palette.primary[600],
    expandedLineBg: 'rgba(49, 151, 149, 0.15)',
    activeIndicatorShadow: '0 0 8px rgba(49, 151, 149, 0.3)',
  },
  tab: {
    activeBg: 'rgba(45, 212, 191, 0.05)',
    closeHover: alphaColors.dark[5],
  },
  titleLink: {
    underlineBg: 'rgba(70, 160, 200, 0.8)',
    underlineShadow: '0 0 10px rgba(70, 160, 200, 0.4)',
  },
  sectionHeading: {
    decorBg: 'rgba(70, 160, 200, 0.8)',
    decorShadow: '0 0 10px rgba(70, 160, 200, 0.4)',
    hoverBg: palette.neutral[50],
  },
  auth: {
    errorColor: palette.status.error.dark,
    dividerColor: palette.neutral[500],
    deleteWarningColor: palette.status.error.dark,
    deleteWarningBorder: palette.status.error.main,
  },
  cookieBanner: {
    rejectButton: {
      hoverBorderColor: palette.neutral[400],
    },
  },
  colorMode: {
    hoverBorderColor: palette.primary[400],
    hoverBg: 'rgba(129, 230, 217, 0.2)',
    iconColor: palette.secondary[600],
    textColor: palette.neutral[700],
  },
  navbar: {
    logoHoverColor: palette.secondary[600],
    mobileMenuButtonHoverBg: palette.neutral[100],
  },
  tiptap: {
    light: {
      textColor: '#1A202C',
      blockquoteBorderColor: '#CBD5E0',
      blockquoteTextColor: '#4A5568',
      codeBlockBg: '#F7FAFC',
      codeBlockColor: '#1A202C',
      codeInlineBg: 'rgba(237, 242, 247, 0.7)',
      placeholderColor: '#A0AEC0',
      hrColor: '#E2E8F0',
    },
    dark: {
      textColor: '#E2E8F0',
      blockquoteBorderColor: '#4A5568',
      blockquoteTextColor: '#A0AEC0',
      codeBlockBg: '#2D3748',
      codeBlockColor: '#E2E8F0',
      codeInlineBg: 'rgba(45, 55, 72, 0.5)',
      placeholderColor: '#718096',
      hrColor: '#4A5568',
    },
  },
  shadow: {
    subtle: {
      light: '0px 1px 2px rgba(0, 0, 0, 0.05)',
      dark: '0px 2px 4px color-mix(in srgb, black 64%, transparent)',
    },
    medium: {
      light: '0px 4px 6px rgba(0, 0, 0, 0.05)',
      dark: '0px 8px 16px color-mix(in srgb, black 64%, transparent)',
    },
    strong: {
      light: '0px 8px 16px rgba(0, 0, 0, 0.1)',
      dark: '0px 16px 32px color-mix(in srgb, black 64%, transparent)',
    },
  },
  gradient: {
    light: {
      background:
        'radial-gradient(circle at 25% 10%, rgba(100, 200, 230, 0.05) 0%, transparent 50%)',
      header:
        'linear-gradient(to right, rgba(236, 253, 255, 0.8) 0%, rgba(236, 250, 254, 0.8) 100%)',
      sidebar:
        'linear-gradient(to bottom, rgba(236, 253, 255, 0.5) 0%, rgba(240, 248, 255, 0.5) 100%)',
      editor: 'radial-gradient(circle at 15% 50%, rgba(240, 255, 255, 0.4) 0%, transparent 70%)',
    },
    dark: {
      background: 'radial-gradient(circle at 25% 10%, rgba(10, 60, 80, 0.1) 0%, transparent 50%)',
      header: 'linear-gradient(to right, rgba(17, 45, 60, 0.8) 0%, rgba(12, 35, 47, 0.8) 100%)',
      sidebar: 'linear-gradient(to bottom, rgba(32, 67, 84, 0.2) 0%, rgba(8, 28, 35, 0.2) 100%)',
      editor: 'radial-gradient(circle at 15% 50%, rgba(10, 50, 70, 0.1) 0%, transparent 60%)',
    },
  },
  hover: {
    light: alphaColors.dark[5],
    dark: alphaColors.light[5],
  },
  active: {
    light: alphaColors.dark[10],
    dark: alphaColors.light[10],
  },
  input: {
    boxShadow: '0 0 0 1px rgba(49, 151, 149, 0.15)',
    light: {
      bg: 'rgba(255, 255, 255, 0.92)',
      hoverBg: 'rgba(255, 255, 255, 1)',
      outlineColor: 'rgba(49, 151, 149, 0.4)',
    },
    dark: {
      bg: 'rgba(16, 42, 54, 0.4)',
      hoverBg: 'rgba(20, 45, 60, 0.6)',
      outlineColor: 'rgba(79, 209, 197, 0.5)',
    },
  },
};

// Semantic tokens - map raw colors to functional purposes
export const tokens = {
  light: {
    // Text colors
    text: {
      primary: palette.neutral[800],
      secondary: palette.neutral[600],
      muted: palette.neutral[500],
      inverse: palette.pure.white,
      footer: palette.neutral[500],
      footerHeading: palette.neutral[600],
    },

    // Background colors
    background: {
      primary: palette.pure.white,
      secondary: palette.neutral[50],
      tertiary: palette.neutral[100],
      brand: palette.primary[500],
      content: '#f8fafc',
      editor: palette.pure.white,
      sidebar: '#eef2f6',
      header: '#e6f0f9',
      subHeader: '#ebf5fa',
      error: palette.status.error.light,
      warning: palette.status.warning.light,
      success: palette.status.success.light,
      info: palette.status.info.light,
      footer: palette.neutral[50],
    },

    // Border colors
    border: {
      primary: palette.neutral[200],
      secondary: palette.neutral[300],
      focus: palette.primary[500],
      input: alphaColors.primary[30],
      error: palette.status.error.main,
      footer: palette.neutral[200],
    },

    // Action colors
    action: {
      primary: palette.primary[500],
      primaryHover: palette.primary[600],
      primaryActive: palette.primary[700],
      secondary: palette.secondary[500],
      secondaryHover: palette.secondary[600],
      secondaryActive: palette.secondary[700],
    },

    // UI component colors
    component: {
      tab: {
        active: palette.primary[600],
        inactive: palette.neutral[600],
        hover: alphaColors.dark[5],
        indicator: palette.primary[500],
        activeBg: sharedComponentTokens.tab.activeBg,
        closeHover: sharedComponentTokens.tab.closeHover,
      },
      card: {
        ...sharedComponentTokens.card.light,
        boxShadow: sharedComponentTokens.card.boxShadow,
      },
      button: {
        delete: {
          hover: sharedComponentTokens.button.delete.hover,
          color: palette.status.error.main,
        },
        expand: {
          hover: sharedComponentTokens.button.expand.hover,
        },
      },
      sortable: {
        activeBg: sharedComponentTokens.sortable.activeBg,
        activeHoverBg: sharedComponentTokens.sortable.activeHoverBg,
        inactiveHoverBg: sharedComponentTokens.sortable.inactiveHoverBg,
        activeColor: sharedComponentTokens.sortable.activeColor,
      },
      sidebar: {
        activeBg: 'rgba(49, 151, 149, 0.1)',
        activeHoverBg: 'rgba(49, 151, 149, 0.2)',
        inactiveHoverBg: 'rgba(237, 242, 247, 0.8)',
        activeColor: palette.primary[600],
        expandedLineBg: 'rgba(49, 151, 149, 0.15)',
        activeIndicatorShadow: '0 0 8px rgba(49, 151, 149, 0.3)',
      },
      dialog: {
        header: {
          bg: palette.neutral[50],
          borderColor: palette.neutral[200],
          textColor: palette.neutral[800],
          iconBg: sharedComponentTokens.dialog.header.iconBg,
          closeColor: sharedComponentTokens.dialog.header.closeColor,
          closeHoverColor: sharedComponentTokens.dialog.header.closeHoverColor,
        },
        action: {
          primary: {
            bg: palette.status.info.main,
            hoverBg: palette.status.info.light,
            activeBg: palette.status.info.main,
            boxShadow: sharedComponentTokens.dialog.action.primary.boxShadow,
          },
          secondary: {
            bg: palette.neutral[100],
            hoverBg: palette.neutral[200],
            color: palette.neutral[800],
          },
          danger: {
            bg: palette.status.error.main,
            hoverBg: palette.status.error.light,
            activeBg: palette.status.error.main,
            boxShadow: sharedComponentTokens.dialog.action.danger.boxShadow,
          },
        },
        pricing: {
          headerBg: sharedComponentTokens.dialog.pricing.headerBg,
          headerColor: sharedComponentTokens.dialog.pricing.headerColor,
          freePlanBg: sharedComponentTokens.dialog.pricing.freePlanBg,
          freePlanHeadingColor: sharedComponentTokens.dialog.pricing.freePlanHeadingColor,
          premiumPlanBg: sharedComponentTokens.dialog.pricing.premiumPlanBg,
          premiumPlanBorderColor: sharedComponentTokens.dialog.pricing.premiumPlanBorderColor,
          premiumPlanTagBg: sharedComponentTokens.dialog.pricing.premiumPlanTagBg,
          premiumPlanHeadingColor: sharedComponentTokens.dialog.pricing.premiumPlanHeadingColor,
          premiumPlanTextColor: sharedComponentTokens.dialog.pricing.premiumPlanTextColor,
          premiumPlanPriceColor: sharedComponentTokens.dialog.pricing.premiumPlanPriceColor,
          premiumPlanDisclaimerColor:
            sharedComponentTokens.dialog.pricing.premiumPlanDisclaimerColor,
        },
      },
      alert: sharedComponentTokens.alert,
      navbar: {
        bg: palette.pure.white,
        borderColor: palette.neutral[200],
        boxShadow: 'sm',
        logoColor: palette.neutral[800],
        logoHoverColor: sharedComponentTokens.navbar.logoHoverColor,
        mobileMenuButtonColor: palette.neutral[700],
        mobileMenuButtonHoverBg: sharedComponentTokens.navbar.mobileMenuButtonHoverBg,
      },
      colorMode: {
        hoverBorderColor: sharedComponentTokens.colorMode.hoverBorderColor,
        hoverBg: sharedComponentTokens.colorMode.hoverBg,
        iconColor: sharedComponentTokens.colorMode.iconColor,
        textColor: sharedComponentTokens.colorMode.textColor,
      },
      cookieBanner: {
        bg: palette.pure.white,
        borderColor: palette.neutral[200],
        linkColor: palette.status.info.dark,
        rejectButton: {
          borderColor: palette.neutral[300],
          color: palette.neutral[700],
          hoverBg: palette.neutral[100],
          hoverBorderColor: sharedComponentTokens.cookieBanner.rejectButton.hoverBorderColor,
        },
      },
      titleLink: {
        color: 'rgba(30, 60, 110, 0.9)',
        shadow: '0 0 25px rgba(100, 180, 255, 0.3)',
        underlineBg: sharedComponentTokens.titleLink.underlineBg,
        underlineShadow: sharedComponentTokens.titleLink.underlineShadow,
      },
      sectionHeading: {
        color: 'rgba(30, 60, 110, 0.9)',
        shadow: '0 1px 2px rgba(0,0,0,0.1)',
        decorBg: sharedComponentTokens.sectionHeading.decorBg,
        decorShadow: sharedComponentTokens.sectionHeading.decorShadow,
        borderColor: palette.neutral[200],
        hoverBg: sharedComponentTokens.sectionHeading.hoverBg,
      },
      auth: {
        errorBg: palette.status.error.light,
        errorColor: sharedComponentTokens.auth.errorColor,
        dividerBg: palette.neutral[200],
        dividerColor: sharedComponentTokens.auth.dividerColor,
        deleteWarningBg: palette.status.error.light,
        deleteWarningColor: sharedComponentTokens.auth.deleteWarningColor,
        deleteWarningBorder: sharedComponentTokens.auth.deleteWarningBorder,
      },
      danger: {
        bg: sharedComponentTokens.danger.light.bg,
        borderColor: sharedComponentTokens.danger.light.borderColor,
        iconBg: sharedComponentTokens.danger.iconBg,
        iconColor: sharedComponentTokens.danger.iconColor,
        headingColor: sharedComponentTokens.danger.light.headingColor,
        textColor: sharedComponentTokens.danger.light.textColor,
        highlightBg: sharedComponentTokens.danger.light.highlightBg,
        highlightBorderColor: sharedComponentTokens.danger.light.highlightBorderColor,
        buttonBg: sharedComponentTokens.danger.light.buttonBg,
        buttonHoverBg: sharedComponentTokens.danger.light.buttonHoverBg,
        buttonActiveBg: sharedComponentTokens.danger.light.buttonActiveBg,
        buttonShadow: sharedComponentTokens.danger.buttonShadow,
        toggleBg: sharedComponentTokens.danger.toggleBg,
      },
      tiptap: sharedComponentTokens.tiptap.light,
      policy: {
        headingColor: palette.neutral[700],
        textColor: sharedComponentTokens.policy.textColor,
      },
      editorToolbar: {
        bg: palette.neutral[50],
        borderColor: palette.neutral[200],
        dividerColor: sharedComponentTokens.editorToolbar.dividerColor,
        activeBg: sharedComponentTokens.editorToolbar.activeBg,
        activeColor: sharedComponentTokens.editorToolbar.activeColor,
      },
      icon: {
        bg: sharedComponentTokens.icon.bg,
      },
      featureIcon: {
        bg: sharedComponentTokens.featureIcon.bg,
        color: '#2c7a7b',
      },
      primaryButton: {
        bg: palette.primary[500],
        hoverBg: palette.primary[600],
        activeBg: palette.primary[700],
        border: palette.primary[500],
        hoverBorder: palette.primary[600],
        color: sharedComponentTokens.primaryButton.color,
      },
      overlay: {
        bg: sharedComponentTokens.overlay.light.bg,
        hoverBg: sharedComponentTokens.overlay.light.hoverBg,
        scrollbarThumb: sharedComponentTokens.overlay.scrollbarThumb,
      },
      footer: {
        bg: palette.neutral[50],
        borderColor: palette.neutral[200],
        dividerColor: sharedComponentTokens.footer.dividerColor,
      },
      input: {
        bg: sharedComponentTokens.input.light.bg,
        textareaHoverBg: sharedComponentTokens.input.light.hoverBg,
        outlineColor: sharedComponentTokens.input.light.outlineColor,
        boxShadow: sharedComponentTokens.input.boxShadow,
      },
    },
  },

  dark: {
    // Text colors
    text: {
      primary: palette.pure.white,
      secondary: palette.neutral[300],
      muted: palette.neutral[400],
      inverse: palette.neutral[900],
      footer: palette.neutral[400],
      footerHeading: palette.neutral[300],
    },

    // Background colors
    background: {
      primary: palette.neutral[900],
      secondary: palette.neutral[800],
      tertiary: palette.neutral[700],
      brand: palette.primary[600],
      content: '#111418',
      editor: '#0f1216',
      sidebar: '#162029',
      header: '#14232b',
      subHeader: '#101b22',
      error: palette.status.error.dark,
      warning: palette.status.warning.dark,
      success: palette.status.success.dark,
      info: palette.status.info.dark,
      footer: palette.neutral[900],
    },

    // Border colors
    border: {
      primary: palette.neutral[700],
      secondary: palette.neutral[600],
      focus: palette.primary[400],
      input: alphaColors.primary[30],
      error: palette.status.error.main,
      footer: palette.neutral[700],
    },

    // Action colors
    action: {
      primary: palette.primary[400],
      primaryHover: palette.primary[300],
      primaryActive: palette.primary[500],
      secondary: palette.secondary[400],
      secondaryHover: palette.secondary[300],
      secondaryActive: palette.secondary[500],
    },

    // UI component colors
    component: {
      tab: {
        active: palette.primary[200],
        inactive: palette.neutral[300],
        hover: alphaColors.light[5],
        indicator: palette.primary[200],
        activeBg: 'rgba(45, 212, 191, 0.1)',
        closeHover: alphaColors.light[10],
      },
      card: {
        ...sharedComponentTokens.card.dark,
        boxShadow: sharedComponentTokens.card.boxShadow,
      },
      button: {
        delete: {
          hover: sharedComponentTokens.button.delete.hover,
          color: palette.status.error.light,
        },
        expand: {
          hover: sharedComponentTokens.button.expand.hover,
        },
      },
      sortable: {
        activeBg: 'rgba(20, 120, 130, 0.2)',
        activeHoverBg: 'rgba(20, 120, 130, 0.3)',
        inactiveHoverBg: 'rgba(45, 55, 72, 0.3)',
        activeColor: palette.primary[200],
      },
      sidebar: {
        activeBg: 'rgba(20, 120, 130, 0.3)',
        activeHoverBg: 'rgba(20, 120, 130, 0.4)',
        inactiveHoverBg: 'rgba(45, 55, 72, 0.4)',
        activeColor: palette.primary[200],
        expandedLineBg: 'rgba(79, 209, 197, 0.2)',
        activeIndicatorShadow: '0 0 8px rgba(79, 209, 197, 0.5)',
      },
      dialog: {
        header: {
          bg: palette.neutral[800],
          borderColor: palette.neutral[700],
          textColor: palette.pure.white,
          iconBg: sharedComponentTokens.dialog.header.iconBg,
          closeColor: palette.neutral[300],
          closeHoverColor: palette.pure.white,
        },
        action: {
          primary: {
            bg: palette.status.info.dark,
            hoverBg: palette.status.info.main,
            activeBg: palette.status.info.dark,
            boxShadow: sharedComponentTokens.dialog.action.primary.boxShadow,
          },
          secondary: {
            bg: palette.neutral[700],
            hoverBg: palette.neutral[600],
            color: palette.pure.white,
          },
          danger: {
            bg: palette.status.error.dark,
            hoverBg: palette.status.error.main,
            activeBg: palette.status.error.dark,
            boxShadow: sharedComponentTokens.dialog.action.danger.boxShadow,
          },
        },
        pricing: {
          headerBg: palette.status.info.dark,
          headerColor: palette.pure.white,
          freePlanBg: palette.neutral[800],
          freePlanHeadingColor: palette.neutral[100],
          premiumPlanBg: palette.status.info.dark,
          premiumPlanBorderColor: palette.status.info.main,
          premiumPlanTagBg: palette.status.info.main,
          premiumPlanHeadingColor: palette.status.info.light,
          premiumPlanTextColor: palette.pure.white,
          premiumPlanPriceColor: palette.pure.white,
          premiumPlanDisclaimerColor: palette.status.info.light,
        },
      },
      alert: sharedComponentTokens.alert,
      navbar: {
        bg: palette.neutral[900],
        borderColor: 'var(--chakra-colors-white-alpha-100)',
        boxShadow: 'none',
        logoColor: palette.pure.white,
        logoHoverColor: palette.secondary[400],
        mobileMenuButtonColor: palette.pure.white,
        mobileMenuButtonHoverBg: 'var(--chakra-colors-white-alpha-200)',
      },
      colorMode: {
        hoverBorderColor: palette.primary[500],
        hoverBg: 'rgba(20, 90, 90, 0.3)',
        iconColor: 'var(--chakra-colors-yellow-300)',
        textColor: palette.neutral[100],
      },
      cookieBanner: {
        bg: palette.neutral[800],
        borderColor: palette.neutral[700],
        linkColor: palette.status.info.light,
        rejectButton: {
          borderColor: palette.neutral[600],
          color: palette.neutral[300],
          hoverBg: palette.neutral[700],
          hoverBorderColor: palette.neutral[500],
        },
      },
      titleLink: {
        color: palette.pure.white,
        shadow: '0 0 20px rgba(0, 150, 255, 0.6), 0 0 40px rgba(0, 100, 255, 0.4)',
        underlineBg: palette.primary[400],
        underlineShadow: 'none',
      },
      sectionHeading: {
        color: palette.pure.white,
        shadow: '0 2px 4px rgba(0,0,0,0.3)',
        decorBg: palette.primary[400],
        decorShadow: 'none',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        hoverBg: 'rgba(255, 255, 255, 0.05)',
      },
      auth: {
        errorBg: 'rgba(254, 178, 178, 0.2)',
        errorColor: 'var(--chakra-colors-red-200)',
        dividerBg: 'rgba(255, 255, 255, 0.2)',
        dividerColor: sharedComponentTokens.auth.dividerColor,
        deleteWarningBg: 'rgba(254, 215, 215, 0.2)',
        deleteWarningColor: 'var(--chakra-colors-red-200)',
        deleteWarningBorder: sharedComponentTokens.auth.deleteWarningBorder,
      },
      danger: {
        bg: sharedComponentTokens.danger.dark.bg,
        borderColor: sharedComponentTokens.danger.dark.borderColor,
        iconBg: sharedComponentTokens.danger.iconBg,
        iconColor: sharedComponentTokens.danger.iconColor,
        headingColor: sharedComponentTokens.danger.dark.headingColor,
        textColor: sharedComponentTokens.danger.dark.textColor,
        highlightBg: sharedComponentTokens.danger.dark.highlightBg,
        highlightBorderColor: sharedComponentTokens.danger.dark.highlightBorderColor,
        buttonBg: sharedComponentTokens.danger.dark.buttonBg,
        buttonHoverBg: sharedComponentTokens.danger.dark.buttonHoverBg,
        buttonActiveBg: sharedComponentTokens.danger.dark.buttonActiveBg,
        buttonShadow: sharedComponentTokens.danger.buttonShadow,
        toggleBg: sharedComponentTokens.danger.toggleBg,
      },
      tiptap: sharedComponentTokens.tiptap.dark,
      policy: {
        headingColor: palette.neutral[100],
        textColor: sharedComponentTokens.policy.textColor,
      },
      editorToolbar: {
        bg: palette.neutral[800],
        borderColor: palette.neutral[700],
        dividerColor: sharedComponentTokens.editorToolbar.dividerColor,
        activeBg: 'rgba(79, 209, 197, 0.15)',
        activeColor: palette.primary[200],
      },
      icon: {
        bg: sharedComponentTokens.icon.bg,
      },
      featureIcon: {
        bg: sharedComponentTokens.featureIcon.bg,
        color: '#4FD1C5',
      },
      primaryButton: {
        bg: palette.primary[600],
        hoverBg: palette.primary[500],
        activeBg: palette.primary[700],
        border: palette.primary[600],
        hoverBorder: palette.primary[500],
        color: sharedComponentTokens.primaryButton.color,
      },
      overlay: {
        bg: sharedComponentTokens.overlay.dark.bg,
        hoverBg: sharedComponentTokens.overlay.dark.hoverBg,
        scrollbarThumb: sharedComponentTokens.overlay.scrollbarThumb,
      },
      footer: {
        bg: palette.neutral[900],
        borderColor: palette.neutral[700],
        dividerColor: sharedComponentTokens.footer.dividerColor,
      },
      input: {
        bg: sharedComponentTokens.input.dark.bg,
        textareaHoverBg: sharedComponentTokens.input.dark.hoverBg,
        outlineColor: sharedComponentTokens.input.dark.outlineColor,
        boxShadow: sharedComponentTokens.input.boxShadow,
      },
    },
  },
};

// Element style tokens for consistent styling patterns
export const elementStyles = {
  light: {
    // Gradients
    gradient: {
      background: sharedComponentTokens.gradient.light.background,
      header: sharedComponentTokens.gradient.light.header,
      sidebar: sharedComponentTokens.gradient.light.sidebar,
      editor: sharedComponentTokens.gradient.light.editor,
    },

    // Shadows
    shadow: {
      subtle: sharedComponentTokens.shadow.subtle.light,
      medium: sharedComponentTokens.shadow.medium.light,
      strong: sharedComponentTokens.shadow.strong.light,
      button: sharedComponentTokens.shadow.subtle.light,
      editor: sharedComponentTokens.shadow.subtle.light,
    },
  },

  dark: {
    // Gradients
    gradient: {
      background: sharedComponentTokens.gradient.dark.background,
      header: sharedComponentTokens.gradient.dark.header,
      sidebar: sharedComponentTokens.gradient.dark.sidebar,
      editor: sharedComponentTokens.gradient.dark.editor,
    },

    // Shadows
    shadow: {
      subtle: sharedComponentTokens.shadow.subtle.dark,
      medium: sharedComponentTokens.shadow.medium.dark,
      strong: sharedComponentTokens.shadow.strong.dark,
      button: sharedComponentTokens.shadow.subtle.dark,
      editor: sharedComponentTokens.shadow.medium.dark,
    },
  },
};
