import { useThemeValues } from '@/components';
import { Button, ButtonProps, Flex, Text } from '@chakra-ui/react';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

export type DialogButtonVariant = 'primary' | 'secondary' | 'danger';

interface DialogActionButtonProps extends Omit<ButtonProps, 'variant'> {
  children: ReactNode;
  icon?: LucideIcon;
  iconSize?: number;
  variant?: DialogButtonVariant;
  onClick?: () => void;
}

/**
 * Consistent button styling for dialog actions
 */
export const DialogActionButton = ({
  children,
  icon: Icon,
  iconSize = 16,
  variant = 'primary',
  onClick,
  ...props
}: DialogActionButtonProps) => {
  const { colors } = useThemeValues();

  // Get colors and styles based on variant
  const getButtonStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          colorScheme: 'red',
          bg: colors.dialogDangerBg,
          color: 'var(--wr-on-danger)',
          _hover: {
            bg: colors.dialogDangerHoverBg,
          },
          _active: {
            bg: colors.dialogDangerActiveBg,
          },
          boxShadow: colors.dialogDangerBoxShadow,
        };
      case 'secondary':
        return {
          colorScheme: 'gray',
          bg: colors.dialogSecondaryBg,
          color: colors.dialogSecondaryColor,
          _hover: {
            bg: colors.dialogSecondaryHoverBg,
          },
          boxShadow: 'none',
        };
      case 'primary':
      default:
        return {
          colorScheme: 'blue',
          bg: colors.dialogPrimaryBg,
          color: 'accentFg',
          _hover: {
            bg: colors.dialogPrimaryHoverBg,
          },
          _active: {
            bg: colors.dialogPrimaryActiveBg,
          },
          boxShadow: colors.dialogPrimaryBoxShadow,
        };
    }
  };

  const buttonStyles = getButtonStyles();
  const isLoading = props.loading === true;

  return (
    <Button
      size="md"
      onClick={onClick}
      fontWeight="medium"
      transition="all 0.2s"
      px={5}
      py={2.5}
      borderRadius="md"
      border="none"
      {...buttonStyles}
      {...props}
    >
      <Flex align="center" gap={2}>
        <Text as="span" color={variant === 'secondary' ? colors.dialogSecondaryColor : 'white'}>
          {children}
        </Text>
        {Icon && !isLoading && <Icon size={iconSize} color="white" />}
      </Flex>
    </Button>
  );
};
