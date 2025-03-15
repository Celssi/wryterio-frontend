import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { ThemeAnimations, ThemeColors, ThemeElementStyles } from '@/models/theme';
import { Button as ChakraButton, ButtonProps as ChakraButtonProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

// Define our custom variant types
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

// Separate interface for theme-dependent style props
interface ThemeStyleProps {
  colorMode: string;
  colors: ThemeColors;
  elementStyles: ThemeElementStyles;
  animations: ThemeAnimations;
}

export interface ButtonProps extends Omit<ChakraButtonProps, 'variant'> {
  variant?: ButtonVariant;
  children: ReactNode;
}

// Move variant styles to a separate function for better organization
const getVariantStyles = (variant: ButtonVariant, themeProps: ThemeStyleProps) => {
  const { colorMode, colors, elementStyles, animations } = themeProps;
  const isDark = colorMode === 'dark';

  // Helper to get theme-dependent values
  const getThemeValue = <T,>(darkValue: T, lightValue: T): T => {
    return isDark ? darkValue : lightValue;
  };

  // Define variant styles
  const variantStyles = {
    primary: {
      borderWidth: '2px',
      borderColor: colors.primaryButtonBorder,
      bg: getThemeValue(colors.primaryButtonBg, 'rgba(40, 180, 170, 0.95)'),
      color: getThemeValue(colors.headingColor, 'white'),
      _hover: {
        transform: animations.buttonHover.transform,
        boxShadow: getThemeValue(elementStyles.buttonShadow, '0 5px 15px rgba(0, 180, 160, 0.3)'),
        bg: getThemeValue(colors.primaryButtonHoverBg, 'rgba(30, 190, 180, 1)'),
        borderColor: colors.primaryButtonHoverBorder,
      },
      boxShadow: getThemeValue(elementStyles.boxShadowLg, '0 4px 12px rgba(0, 180, 160, 0.2)'),
    },
    secondary: {
      borderWidth: '2px',
      borderColor: getThemeValue(colors.secondaryAccent, 'rgba(100, 180, 230, 0.8)'),
      color: getThemeValue(colors.secondaryAccent, 'rgba(50, 120, 180, 0.9)'),
      _hover: {
        transform: animations.buttonHover.transform,
        boxShadow: getThemeValue(elementStyles.buttonShadow, '0 5px 15px rgba(100, 180, 230, 0.2)'),
        borderColor: getThemeValue(colors.secondaryAccentHover, 'rgba(80, 160, 220, 0.9)'),
        color: getThemeValue(colors.secondaryAccentHover, 'rgba(40, 110, 170, 1)'),
      },
      boxShadow: getThemeValue(elementStyles.boxShadowMd, '0 4px 12px rgba(100, 180, 230, 0.15)'),
      backdropFilter: 'blur(5px)',
      bg: getThemeValue('transparent', 'rgba(255, 255, 255, 0.3)'),
    },
    outline: {
      borderColor: colors.borderColor,
      _hover: {
        bg: getThemeValue('rgba(255, 255, 255, 0.05)', 'rgba(0, 0, 0, 0.02)'),
      },
    },
    ghost: {
      _hover: {
        bg: getThemeValue('rgba(255, 255, 255, 0.05)', 'rgba(0, 0, 0, 0.02)'),
      },
    },
  };

  return variantStyles[variant];
};

// Map our custom variants to Chakra variants
const chakraVariantMap: Record<ButtonVariant, ChakraButtonProps['variant']> = {
  primary: 'solid',
  secondary: 'outline',
  outline: 'outline',
  ghost: 'ghost',
};

// Define minimum sizes that meet accessibility standards
const getSizeProps = (size: ChakraButtonProps['size']) => {
  // Convert size to string for switch statement, default to 'md'
  const sizeStr = size?.toString() || 'md';
  
  switch (sizeStr) {
    case 'xs':
      return { height: '40px', minWidth: '40px', fontSize: 'xs', px: 3, py: 2 };
    case 'sm':
      return { height: '44px', minWidth: '44px', fontSize: 'sm', px: 4, py: 3 };
    case 'md':
      return { height: '48px', minWidth: '80px', fontSize: 'md', px: 6, py: 4 };
    case 'lg':
      return { height: '56px', minWidth: '100px', fontSize: 'lg', px: 8, py: 5 };
    default:
      return { height: '48px', minWidth: '80px', fontSize: 'md', px: 6, py: 4 };
  }
};

export const Button = ({ variant = 'primary', children, ...props }: ButtonProps) => {
  const { colorMode } = useColorMode();
  const { colors, elementStyles, animations } = useThemeValues();
  
  // Get size-specific props based on the button size
  const sizeProps = getSizeProps(props.size);

  const baseProps = {
    ...sizeProps,
    fontWeight: 'medium',
    borderRadius: 'md',
    transition: 'all 0.2s',
    _active: {
      ...animations.buttonActive,
    },
    ...props,
  };

  const variantStyles = getVariantStyles(variant, {
    colorMode,
    colors,
    elementStyles,
    animations,
  });

  return (
    <ChakraButton {...baseProps} {...variantStyles} variant={chakraVariantMap[variant]}>
      {children}
    </ChakraButton>
  );
};
