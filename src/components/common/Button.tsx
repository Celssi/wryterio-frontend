import { Button as ChakraButton, ButtonProps as ChakraButtonProps } from '@chakra-ui/react';
import { useColorMode } from '@/components/ui/color-mode';
import { useThemeValues } from '@/components/ui/color-mode';
import { ReactNode } from 'react';

export interface ButtonProps extends Omit<ChakraButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  children: ReactNode;
}

export const Button = ({ variant = 'primary', children, ...props }: ButtonProps) => {
  const { colorMode } = useColorMode();
  const { colors, elementStyles, animations } = useThemeValues();
  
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
  
  // Primary button style
  if (variant === 'primary') {
    return (
      <ChakraButton
        {...baseProps}
        borderWidth="2px"
        borderColor={colors.primaryButtonBorder}
        bg={colorMode === 'dark' ? colors.primaryButtonBg : 'rgba(40, 180, 170, 0.95)'}
        color={colorMode === 'dark' ? colors.headingColor : 'white'}
        _hover={{
          transform: animations.buttonHover.transform,
          boxShadow: colorMode === 'dark'
            ? elementStyles.buttonShadow
            : '0 5px 15px rgba(0, 180, 160, 0.3)',
          bg: colorMode === 'dark' ? colors.primaryButtonHoverBg : 'rgba(30, 190, 180, 1)',
          borderColor: colors.primaryButtonHoverBorder,
        }}
        boxShadow={colorMode === 'dark'
          ? elementStyles.boxShadowLg
          : '0 4px 12px rgba(0, 180, 160, 0.2)'}
      >
        {children}
      </ChakraButton>
    );
  }
  
  // Secondary button style
  if (variant === 'secondary') {
    return (
      <ChakraButton
        {...baseProps}
        variant="outline"
        borderWidth="2px"
        borderColor={colorMode === 'dark' ? colors.secondaryAccent : 'rgba(100, 180, 230, 0.8)'}
        color={colorMode === 'dark' ? colors.secondaryAccent : 'rgba(50, 120, 180, 0.9)'}
        _hover={{
          transform: animations.buttonHover.transform,
          boxShadow: colorMode === 'dark'
            ? elementStyles.buttonShadow
            : '0 5px 15px rgba(100, 180, 230, 0.2)',
          borderColor: colorMode === 'dark' ? colors.secondaryAccentHover : 'rgba(80, 160, 220, 0.9)',
          color: colorMode === 'dark' ? colors.secondaryAccentHover : 'rgba(40, 110, 170, 1)',
        }}
        boxShadow={colorMode === 'dark'
          ? elementStyles.boxShadowMd
          : '0 4px 12px rgba(100, 180, 230, 0.15)'}
        backdropFilter="blur(5px)"
        bg={colorMode === 'dark' ? 'transparent' : 'rgba(255, 255, 255, 0.3)'}
      >
        {children}
      </ChakraButton>
    );
  }
  
  // Outline button style
  if (variant === 'outline') {
    return (
      <ChakraButton
        {...baseProps}
        variant="outline"
        borderColor={colors.borderColor}
        _hover={{
          bg: colorMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
        }}
      >
        {children}
      </ChakraButton>
    );
  }
  
  // Ghost button style (default fallback)
  return (
    <ChakraButton
      {...baseProps}
      variant="ghost"
      _hover={{
        bg: colorMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
      }}
    >
      {children}
    </ChakraButton>
  );
}; 