import { useColorMode } from '@/components';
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
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Get colors and styles based on variant
  const getButtonStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          colorScheme: 'red',
          bg: isDark ? 'red.600' : 'red.500',
          _hover: {
            bg: isDark ? 'red.500' : 'red.400',
          },
          _active: {
            bg: isDark ? 'red.600' : 'red.500',
          },
          boxShadow: isDark
            ? '0 2px 10px rgba(254, 178, 178, 0.15)'
            : '0 2px 10px rgba(254, 178, 178, 0.2)',
        };
      case 'secondary':
        return {
          colorScheme: 'gray',
          bg: isDark ? 'gray.700' : 'gray.100',
          color: isDark ? 'white' : 'gray.800',
          _hover: {
            bg: isDark ? 'gray.600' : 'gray.200',
          },
          boxShadow: 'none',
        };
      case 'primary':
      default:
        return {
          colorScheme: 'blue',
          bg: isDark ? 'blue.600' : 'blue.500',
          _hover: {
            bg: isDark ? 'blue.500' : 'blue.400',
          },
          _active: {
            bg: isDark ? 'blue.600' : 'blue.500',
          },
          boxShadow: isDark
            ? '0 2px 10px rgba(74, 144, 226, 0.15)'
            : '0 2px 10px rgba(74, 144, 226, 0.2)',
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
        <Text as="span" color={variant === 'secondary' ? (isDark ? 'white' : 'gray.800') : 'white'}>
          {children}
        </Text>
        {Icon && !isLoading && <Icon size={iconSize} color="white" />}
      </Flex>
    </Button>
  );
};
