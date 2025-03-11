import { Box, Button, Dialog, Flex, Portal, Text } from '@chakra-ui/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { ReactNode, RefObject } from 'react';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';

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
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();

  // Default confirm button text if not provided
  const defaultConfirmText = t('editor.dialogs.confirm');

  return (
    <Dialog.Root open={isOpen} onOpenChange={e => e?.open === false && onClose()}>
      <Portal>
        <Dialog.Backdrop
          bg="blackAlpha.600"
          backdropFilter="blur(4px)"
          transition="all 0.2s ease-in-out"
        />
        <Dialog.Positioner>
          <Box pt="10vh">
            <Dialog.Content
              bg={colors.contentBgColor}
              borderColor={colors.borderColor}
              borderWidth="1px"
              borderRadius="lg"
              boxShadow={elementStyles.boxShadowXl}
              p={0}
              maxW="420px"
              overflow="hidden"
              animation="dialogIn 0.2s ease-out"
              style={{
                animationName: 'dialogIn',
                animationDuration: '0.2s',
                animationTimingFunction: 'ease-out',
              }}
            >
              <Box
                bg={colorMode === 'dark' ? 'red.900' : 'red.50'}
                p={4}
                borderBottomWidth="1px"
                borderBottomColor={colorMode === 'dark' ? 'red.800' : 'red.100'}
              >
                <Flex align="center" gap={3}>
                  <Box
                    bg={colorMode === 'dark' ? 'red.500' : 'red.500'}
                    p={2}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <AlertTriangle size={18} color={colorMode === 'dark' ? 'white' : 'white'} />
                  </Box>
                  <Dialog.Title
                    fontWeight="bold"
                    fontSize="xl"
                    color={colorMode === 'dark' ? 'white' : 'red.700'}
                  >
                    {title}
                  </Dialog.Title>
                </Flex>
              </Box>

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
                  <Dialog.CloseTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      ref={cancelRef}
                      color={colorMode === 'dark' ? 'gray.300' : 'gray.600'}
                      aria-label={t('editor.dialogs.cancel')}
                      minW="auto"
                      h="auto"
                      p={1}
                      _hover={{
                        bg: 'transparent',
                        color: colorMode === 'dark' ? 'white' : 'black',
                        opacity: 0.8,
                      }}
                      position="absolute"
                      top="18px"
                      right="16px"
                    >
                      <Box as="span" fontSize="3xl" fontWeight="normal">
                        ×
                      </Box>
                    </Button>
                  </Dialog.CloseTrigger>
                  <Button
                    colorScheme="red"
                    size="md"
                    onClick={() => {
                      onConfirm();
                      onClose();
                    }}
                    _hover={{
                      bg: colorMode === 'dark' ? 'red.500' : 'red.400',
                    }}
                    _active={{
                      bg: colorMode === 'dark' ? 'red.600' : 'red.500',
                    }}
                    fontWeight="medium"
                    transition="all 0.2s"
                    px={5}
                    py={2.5}
                    borderRadius="md"
                    boxShadow={
                      colorMode === 'dark'
                        ? '0 2px 10px rgba(254, 178, 178, 0.15)'
                        : '0 2px 10px rgba(254, 178, 178, 0.2)'
                    }
                    bg={colorMode === 'dark' ? 'red.600' : 'red.500'}
                    border="none"
                  >
                    <Flex align="center" gap={2}>
                      <Text as="span" color="white">
                        {confirmButtonText || defaultConfirmText}
                      </Text>
                      {isDestructive && <Trash2 size={16} color="white" />}
                    </Flex>
                  </Button>
                </Dialog.Footer>
              </Box>
            </Dialog.Content>
          </Box>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
