import { Button, ButtonProps } from '@/components/ui/buttons/Button';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { Box, BoxProps, Flex, Heading, Text } from '@chakra-ui/react';
import { LucideIcon } from 'lucide-react';
import React from 'react';

interface EmptyStateProps extends Omit<BoxProps, 'title'> {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionText?: string;
  onAction?: () => void;
  actionProps?: ButtonProps;
  iconSize?: number;
  variant?: 'default' | 'compact' | 'minimal';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon,
  actionText,
  onAction,
  actionProps,
  iconSize = 48,
  variant = 'default',
  ...boxProps
}) => {
  const { colors } = useThemeValues();

  const variantStyles = {
    default: {
      box: {
        p: { base: 6, md: 8 },
        borderWidth: '1px',
        borderColor: colors.borderColor,
        borderRadius: 'lg',
        bg: colors.contentBgColor,
      },
      titleSize: 'lg' as const,
      descriptionSize: 'md',
      iconBox: {
        width: '80px',
        height: '80px',
        mb: 6,
      },
    },
    compact: {
      box: {
        p: { base: 4, md: 6 },
        borderWidth: '1px',
        borderColor: colors.borderColor,
        borderRadius: 'md',
        bg: colors.contentBgColor,
      },
      titleSize: 'md' as const,
      descriptionSize: 'sm',
      iconBox: {
        width: '64px',
        height: '64px',
        mb: 4,
      },
    },
    minimal: {
      box: {
        p: { base: 4 },
        bg: 'transparent',
      },
      titleSize: 'md' as const,
      descriptionSize: 'sm',
      iconBox: {
        width: '48px',
        height: '48px',
        mb: 3,
      },
    },
  };

  const style = variantStyles[variant];

  return (
    <Box textAlign="center" width="100%" {...style.box} {...boxProps}>
      {Icon && (
        <Flex
          alignItems="center"
          justifyContent="center"
          borderRadius="full"
          bg={colors.contentBgColor}
          {...style.iconBox}
          mx="auto"
        >
          <Icon size={iconSize} color={colors.accentColor} />
        </Flex>
      )}

      <Heading as="h3" size={style.titleSize} mb={2} color={colors.headingColor}>
        {title}
      </Heading>

      <Text color={colors.textColor} fontSize={style.descriptionSize} mb={actionText ? 6 : 0}>
        {description}
      </Text>

      {actionText && onAction && (
        <Button mt={4} onClick={onAction} variant="primary" size="md" {...actionProps}>
          {actionText}
        </Button>
      )}
    </Box>
  );
};
