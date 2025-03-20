import { useColorMode, useThemeValues } from '@/components/ui/providers';
import { Text } from '@chakra-ui/react';

export const Tagline = ({ visible, subtitle }: { visible: boolean; subtitle: string }) => {
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();

  return visible ? (
    <Text
      fontSize="lg"
      color={colors.taglineColor}
      fontStyle="italic"
      textShadow={colors.taglineShadow}
      mt={4}
      mb={6}
      fontWeight={colorMode === 'dark' ? 'normal' : 'medium'}
      textAlign="center"
    >
      {subtitle}
    </Text>
  ) : null;
};
