'use client';

import { useThemeValues } from '@/components/ui';
import {
  dialogContentVariants,
  dialogEnterTransition,
  parseCssDurationToSeconds,
} from '@/lib/motion';
import { Box, type BoxProps, Dialog, Portal } from '@chakra-ui/react';
import { m } from 'framer-motion';
import { ReactNode } from 'react';

const MotionBox = m.create(Box);

interface DialogWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen?: () => void;
  children: ReactNode;
  maxW?: string;
  /** Top padding for the positioner; supports responsive values (e.g. `{ base: '2vh', md: '10vh' }`). */
  pt?: BoxProps['pt'];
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
  onOpen,
  children,
  maxW = '420px',
  pt = '10vh',
  animation = {
    duration: '0.2s',
    timingFunction: 'ease-out',
  },
}: DialogWrapperProps) => {
  const { colors, elementStyles } = useThemeValues();
  const durationSec = parseCssDurationToSeconds(animation.duration);
  const enterTransition = dialogEnterTransition(durationSec, animation.timingFunction);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={e => {
        if (e.open) {
          onOpen?.();
        } else {
          onClose();
        }
      }}
    >
      <Portal>
        <Dialog.Backdrop
          bg="blackAlpha.600"
          backdropFilter="blur(4px)"
          transition="all 0.2s ease-in-out"
        />
        <Dialog.Positioner>
          <Box pt={pt}>
            <Dialog.Content
              bg="transparent"
              borderWidth={0}
              boxShadow="none"
              p={0}
              maxW="100vw"
              w={maxW}
              overflow="visible"
            >
              <MotionBox
                bg={colors.contentBgColor}
                borderColor={colors.borderColor}
                borderWidth="1px"
                borderRadius="lg"
                boxShadow={elementStyles.boxShadowXl}
                p={0}
                w="100%"
                maxW="100%"
                overflow="hidden"
                variants={dialogContentVariants}
                initial="initial"
                animate="animate"
                transition={enterTransition}
              >
                {children}
              </MotionBox>
            </Dialog.Content>
          </Box>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
