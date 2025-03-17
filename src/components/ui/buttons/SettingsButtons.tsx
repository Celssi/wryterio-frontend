'use client';

import { ColorModeButton, LanguageSelector } from '@/components';
import { Box, Flex } from '@chakra-ui/react';
import { usePathname } from 'next/navigation';
import React from 'react';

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
  const pathname = usePathname();
  
  // Show settings buttons only on editor page where navbar is hidden
  if (!pathname?.startsWith('/editor')) {
    return null;
  }

  return (
    <Box position={position} top={top} right={right} zIndex={zIndex}>
      <Flex alignItems="center" gap={2}>
        <LanguageSelector />
        <ColorModeButton />
      </Flex>
    </Box>
  );
};
