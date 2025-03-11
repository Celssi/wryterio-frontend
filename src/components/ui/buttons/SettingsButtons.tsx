'use client';

import { Box, Flex } from '@chakra-ui/react';
import React from 'react';

import { ColorModeButton, LanguageSelector } from '@/components';

interface SettingsButtonsProps {
  position?: 'absolute' | 'relative' | 'fixed';
  top?: string | number;
  right?: string | number;
  zIndex?: string | number;
}

export const SettingsButtons: React.FC<SettingsButtonsProps> = ({
  position = 'absolute',
  top = 4,
  right = 4,
  zIndex = 5,
}) => {
  return (
    <Box position={position} top={top} right={right} zIndex={zIndex}>
      <Flex alignItems="center" gap={2}>
        <LanguageSelector />
        <ColorModeButton />
      </Flex>
    </Box>
  );
};
