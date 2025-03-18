import { useColorMode } from '@/components';
import { Box, Button, Dialog, Flex } from '@chakra-ui/react';
import { LucideIcon } from 'lucide-react';
import { RefObject } from 'react';

interface DialogHeaderProps {
  title: string;
  icon?: LucideIcon;
  iconSize?: number;
  color?: string;
  bg?: string;
  iconBg?: string;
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
  color,
  bg,
  iconBg,
  onClose,
  cancelRef,
  closeButtonLabel = 'Close',
}: DialogHeaderProps) => {
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Default colors if not provided
  const defaultBg = isDark ? 'gray.800' : 'gray.50';
  const defaultColor = isDark ? 'white' : 'gray.800';

  // Determine icon background color - derive from header bg if not explicitly provided
  const defaultIconBg = bg?.includes('red') ? 'red.500' : 'blue.500';
  const finalIconBg = iconBg || defaultIconBg;

  return (
    <Box
      bg={bg || defaultBg}
      p={4}
      borderBottomWidth="1px"
      borderBottomColor={isDark ? 'gray.700' : 'gray.200'}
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
            <Icon size={iconSize} color={isDark ? 'white' : 'white'} />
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
          ref={cancelRef as any}
          color={isDark ? 'gray.300' : 'gray.600'}
          aria-label={closeButtonLabel}
          minW="auto"
          h="auto"
          p={1}
          _hover={{
            bg: 'transparent',
            color: isDark ? 'white' : 'black',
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
