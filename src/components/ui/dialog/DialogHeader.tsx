import { useThemeValues } from '@/components';
import { Box, Button, Dialog, Flex } from '@chakra-ui/react';
import { LucideIcon } from 'lucide-react';
import { RefObject } from 'react';

interface DialogHeaderProps {
  title: string;
  icon?: LucideIcon;
  iconSize?: number;
  /** Lucide stroke color; defaults to white when omitted. */
  iconColor?: string;
  color?: string;
  bg?: string;
  iconBg?: string;
  /** Overrides theme `dialogHeaderBorderColor` when set. */
  borderBottomColor?: string;
  onClose?: () => void;
  cancelRef?: RefObject<HTMLButtonElement | null>;
  closeButtonLabel?: string;
}

/**
 * Reusable header component for dialogs
 */
export const DialogHeader = ({
  title,
  icon: Icon,
  iconSize = 18,
  iconColor,
  color,
  bg,
  iconBg,
  borderBottomColor: headerBorderBottomColor,
  onClose,
  cancelRef,
}: DialogHeaderProps) => {
  const { colors } = useThemeValues();

  // Default colors if not provided
  const defaultBg = colors.dialogHeaderBg;
  const defaultColor = colors.dialogHeaderTextColor;

  // Determine icon background color - derive from header bg if not explicitly provided
  const defaultIconBg = bg?.includes('red') ? 'red.500' : colors.dialogHeaderIconBg;
  const finalIconBg = iconBg || defaultIconBg;

  return (
    <Box
      bg={bg || defaultBg}
      p={4}
      borderBottomWidth="1px"
      borderBottomColor={headerBorderBottomColor ?? colors.dialogHeaderBorderColor}
      position="relative"
    >
      <Flex align="center" gap={3}>
        {Icon && (
          <Box
            bg={finalIconBg}
            p={2}
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Icon size={iconSize} color={iconColor ?? 'white'} />
          </Box>
        )}
        <Dialog.Title fontWeight="bold" fontSize="xl" color={color || defaultColor}>
          {title}
        </Dialog.Title>
      </Flex>

      {onClose && (
        <Button
          variant="ghost"
          size="sm"
          ref={cancelRef as React.Ref<HTMLButtonElement>}
          color={colors.dialogCloseButtonColor}
          minW="auto"
          h="auto"
          p={1}
          _hover={{
            bg: 'transparent',
            color: colors.dialogCloseButtonHoverColor,
            opacity: 0.8,
          }}
          position="absolute"
          top="18px"
          right="16px"
          onClick={onClose}
        >
          <Box as="span" fontSize="3xl" fontWeight="normal">
            ×
          </Box>
        </Button>
      )}
    </Box>
  );
};
