'use client';

import { useThemeValues } from '@/components/ui';
import { Box, BoxProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

export type AuthInlineAlertVariant = 'error' | 'warning' | 'success';

export interface AuthInlineAlertProps extends Omit<BoxProps, 'children'> {
  variant: AuthInlineAlertVariant;
  children: ReactNode;
}

export function AuthInlineAlert({ variant, children, mb = 4, ...rest }: AuthInlineAlertProps) {
  const { colors } = useThemeValues();

  const variantStyles =
    variant === 'error'
      ? { bg: colors.authErrorBg, color: colors.authErrorColor }
      : variant === 'warning'
        ? {
            bg: colors.authDeleteWarningBg,
            color: colors.authDeleteWarningColor,
            borderLeftWidth: '4px',
            borderLeftColor: colors.authDeleteWarningBorder,
          }
        : {
            bg: colors.alertSuccessBg,
            color: colors.alertSuccessIconColor,
          };

  return (
    <Box p={3} borderRadius="md" mb={mb} {...variantStyles} {...rest}>
      {children}
    </Box>
  );
}
