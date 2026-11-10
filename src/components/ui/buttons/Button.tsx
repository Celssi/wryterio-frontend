import { useThemeValues } from '@/components/ui';
import { ThemeAnimations, ThemeColors, ThemeElementStyles } from '@/models';
import { Button as ChakraButton, ButtonProps as ChakraButtonProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

// Define our custom variant types
export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'dangerOutline';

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
  const { colors, elementStyles, animations } = themeProps;

  // Define variant styles
  const variantStyles = {
    primary: {
      borderWidth: '2px',
      borderColor: colors.primaryButtonBorder,
      bg: colors.primaryButtonBg,
      color: colors.primaryButtonColor,
      _hover: {
        transform: animations.buttonHover.transform,
        boxShadow: elementStyles.buttonShadow,
        bg: colors.primaryButtonHoverBg,
        borderColor: colors.primaryButtonHoverBorder,
      },
      boxShadow: elementStyles.boxShadowSm,
    },
    secondary: {
      borderWidth: '2px',
      borderColor: colors.secondaryAccent,
      color: colors.secondaryAccent,
      _hover: {
        transform: animations.buttonHover.transform,
        boxShadow: elementStyles.buttonShadow,
        borderColor: colors.secondaryAccentHover,
        color: colors.secondaryAccentHover,
      },
      boxShadow: elementStyles.boxShadowSm,
      backdropFilter: 'blur(5px)',
      bg: 'transparent',
    },
    outline: {
      borderColor: colors.primaryButtonBorder,
      bg: 'var(--wr-surface)',
      _hover: {
        bg: 'var(--wr-surface-2)',
      },
    },
    ghost: {
      _hover: {
        bg: 'var(--wr-surface-2)',
      },
    },
    danger: {
      borderWidth: '2px',
      borderColor: colors.dangerBorderColor,
      bg: colors.dangerButtonBg,
      color: 'white',
      _hover: {
        transform: animations.buttonHover.transform,
        boxShadow: elementStyles.buttonShadow,
        bg: colors.dangerButtonHoverBg,
        borderColor: colors.dangerBorderColor,
      },
      boxShadow: elementStyles.boxShadowSm,
    },
    // Same shape as `outline`, in danger colours: for destructive actions that
    // sit next to an outline button (e.g. "Remove cover" beside "Replace").
    dangerOutline: {
      borderColor: colors.dangerBorderColor,
      color: colors.deleteButtonColor,
      bg: 'var(--wr-surface)',
      _hover: {
        bg: colors.deleteButtonHoverBg,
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
  danger: 'solid',
  dangerOutline: 'outline',
};

// Define minimum sizes that meet accessibility standards
const getSizeProps = (size: ChakraButtonProps['size']) => {
  // Convert size to string for switch statement, default to 'md'
  const sizeStr = size?.toString() || 'md';

  switch (sizeStr) {
    case 'xs':
      return { height: '40px', minWidth: '40px', fontSize: 'xs', px: 3 };
    case 'sm':
      return { height: '44px', minWidth: '44px', fontSize: 'sm', px: 4 };
    case 'md':
      return { height: '48px', minWidth: '80px', fontSize: 'md', px: 6 };
    case 'lg':
      return { height: '56px', minWidth: '100px', fontSize: 'lg', px: 8 };
    default:
      return { height: '48px', minWidth: '80px', fontSize: 'md', px: 6 };
  }
};

export const Button = ({ variant = 'primary', children, ...props }: ButtonProps) => {
  const { colorMode, colors, elementStyles, animations } = useThemeValues();

  // Get size-specific props based on the button size
  const sizeProps = getSizeProps(props.size);

  const baseProps = {
    ...sizeProps,
    fontWeight: 'medium',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1.2,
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
