import { useThemeValues } from '@/components/ui';
import { Box, Dialog, Portal } from '@chakra-ui/react';
import { ReactNode } from 'react';

interface DialogWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  maxW?: string;
  pt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animation?: {
    duration?: string;
    timingFunction?: string;
  };
}

/**
 * Reusable wrapper for dialogs to maintain consistent styling and behavior
 */
export const DialogWrapper = ({
  isOpen,
  onClose,
  children,
  maxW = '420px',
  pt = '10vh',
  animation = {
    duration: '0.2s',
    timingFunction: 'ease-out',
  },
}: DialogWrapperProps) => {
  const { colors, elementStyles } = useThemeValues();

  return (
    <Dialog.Root open={isOpen} onOpenChange={e => e?.open === false && onClose()}>
      <Portal>
        <Dialog.Backdrop
          bg="blackAlpha.600"
          backdropFilter="blur(4px)"
          transition="all 0.2s ease-in-out"
        />
        <Dialog.Positioner>
          <Box pt={pt}>
            <Dialog.Content
              bg={colors.contentBgColor}
              borderColor={colors.borderColor}
              borderWidth="1px"
              borderRadius="lg"
              boxShadow={elementStyles.boxShadowXl}
              p={0}
              maxW={'100vw'}
              w={maxW}
              overflow="hidden"
              animation="dialogIn 0.2s ease-out"
              style={{
                animationName: 'dialogIn',
                animationDuration: animation.duration,
                animationTimingFunction: animation.timingFunction,
              }}
            >
              {children}
            </Dialog.Content>
          </Box>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
