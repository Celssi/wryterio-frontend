import { Text } from '@chakra-ui/react';

import { useColorMode } from '@/components/ui/providers/ColorMode';

export const Tagline = ({ visible, subtitle }: { visible: boolean; subtitle: string }) => {
  const { colorMode } = useColorMode();

  return visible ? (
    <Text
      fontSize="lg"
      color={colorMode === 'dark' ? 'gray.200' : 'rgba(50, 80, 110, 0.85)'}
      fontStyle="italic"
      textShadow={colorMode === 'dark' ? '0 2px 5px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.15)'}
      mt={4}
      mb={6}
      fontWeight={colorMode === 'dark' ? 'normal' : 'medium'}
      textAlign="center"
    >
      {subtitle}
    </Text>
  ) : null;
};
