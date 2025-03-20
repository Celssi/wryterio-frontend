import { useThemeValues } from '@/components/ui/providers';
import { Box, BoxProps } from '@chakra-ui/react';
import React, { ReactNode } from 'react';

interface CardProps extends BoxProps {
  children: ReactNode;
  variant?: 'outlined' | 'elevated' | 'hover-effect';
}

export const Card: React.FC<CardProps> = ({ children, variant = 'outlined', ...boxProps }) => {
  const { colors, elementStyles } = useThemeValues();

  // Base props common to all variants
  const baseProps: BoxProps = {
    borderRadius: 'lg',
    overflow: 'hidden',
    transition: 'all 0.2s',
    bg: colors.contentBgColor,
    ...boxProps,
  };

  // Variant specific styles
  const variantStyles: Record<string, BoxProps> = {
    outlined: {
      borderWidth: '1px',
      borderColor: colors.borderColor,
    },
    elevated: {
      borderWidth: '1px',
      borderColor: colors.borderColor,
      boxShadow: elementStyles.boxShadowMd,
    },
    'hover-effect': {
      borderWidth: '1px',
      borderColor: colors.borderColor,
      _hover: {
        transform: 'translateY(-2px)',
        boxShadow: elementStyles.boxShadowLg,
        borderColor: colors.accentColor,
      },
    },
  };

  return (
    <Box {...baseProps} {...variantStyles[variant]}>
      {children}
    </Box>
  );
};
