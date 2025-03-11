import { Button as ChakraButton, ButtonProps as ChakraButtonProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';

type ChakraVariant = NonNullable<ChakraButtonProps['variant']>;

export interface ButtonProps extends Omit<ChakraButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  children: ReactNode;
}

export const Button = ({ variant = 'primary', children, ...props }: ButtonProps) => {
  const { colorMode } = useColorMode();
  const { colors, elementStyles, animations } = useThemeValues();
  const isDark = colorMode === 'dark';

  // Base button properties
  const baseProps = {
    size: props.size || 'md',
    py: props.py || (props.size === 'lg' ? 7 : 4),
    px: props.px || (props.size === 'lg' ? 10 : 6),
    fontSize: props.fontSize || (props.size === 'lg' ? 'lg' : 'md'),
    fontWeight: 'medium',
    borderRadius: 'md',
    transition: 'all 0.2s',
    _active: {
      ...animations.buttonActive,
    },
    ...props,
  };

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

  // Map our custom variants to Chakra variants
  const chakraVariantMap: Record<ButtonProps['variant'] & string, ChakraVariant> = {
    primary: 'solid',
    secondary: 'outline',
    outline: 'outline',
    ghost: 'ghost',
  };

  // Apply the selected variant style
  return (
    <ChakraButton {...baseProps} {...variantStyles[variant]} variant={chakraVariantMap[variant]}>
      {children}
    </ChakraButton>
  );
};
