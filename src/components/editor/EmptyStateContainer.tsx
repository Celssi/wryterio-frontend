import { Box, BoxProps } from '@chakra-ui/react';

import { useThemeValues } from '@/components/ui/providers/ColorMode';

/**
 * Container for empty states in the editor
 */
export const EmptyStateContainer = (props: BoxProps) => {
  const { colors, elementStyles } = useThemeValues();

  return (
    <Box
      flex={1}
      bg={colors.contentBgColor}
      p={10}
      backgroundImage={elementStyles.editorGradient}
      display="flex"
      alignItems="center"
      justifyContent="center"
      h="100%"
      {...props}
    />
  );
};
