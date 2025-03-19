import { useColorMode } from '@/components';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Dialog, Flex, Text } from '@chakra-ui/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { ReactNode, RefObject } from 'react';

export interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: ReactNode;
  confirmButtonText?: string;
  cancelButtonText?: string;
  cancelRef: RefObject<HTMLButtonElement>;
  isDestructive?: boolean;
  additionalMessage?: string;
}

export const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmButtonText,
  cancelRef,
  isDestructive = false,
  additionalMessage,
}: ConfirmationDialogProps) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();

  // Default confirm button text if not provided
  const defaultConfirmText = t('editor.dialogs.confirm');
  const isDark = colorMode === 'dark';

  // Set colors based on whether this is a destructive action
  const headerBg = isDestructive
    ? isDark
      ? 'red.900'
      : 'red.50'
    : isDark
      ? 'gray.800'
      : 'gray.50';

  const headerColor = isDestructive
    ? isDark
      ? 'white'
      : 'red.700'
    : isDark
      ? 'white'
      : 'gray.800';

  const iconBg = isDestructive ? 'red.500' : 'blue.500';

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <DialogWrapper isOpen={isOpen} onClose={onClose}>
      <DialogHeader
        title={title}
        icon={isDestructive ? Trash2 : AlertTriangle}
        bg={headerBg}
        color={headerColor}
        iconBg={iconBg}
        cancelRef={cancelRef}
        closeButtonLabel={t('editor.dialogs.cancel')}
        onClose={onClose}
      />

      <Box px={6} py={5}>
        <Dialog.Body p={0} mb={5}>
          <Flex flexDirection="column" gap={2}>
            <Text fontWeight="medium" fontSize="md">
              {message}
            </Text>
            {additionalMessage && (
              <Text mt={3} fontSize="sm" color={colors.mutedTextColor}>
                {additionalMessage}
              </Text>
            )}
          </Flex>
        </Dialog.Body>

        <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={8}>
          <DialogActionButton
            variant="danger"
            onClick={handleConfirm}
            icon={isDestructive ? Trash2 : undefined}
          >
            {confirmButtonText || defaultConfirmText}
          </DialogActionButton>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
};
