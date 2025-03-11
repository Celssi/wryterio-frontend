import { Text, TextProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

import { useThemeValues } from '@/components/ui/providers/ColorMode';

/**
 * A title with a gradient background applied to the text
 */
interface GradientTitleProps extends Omit<TextProps, 'bgGradient' | 'bgClip'> {
  children: ReactNode;
}

export const GradientTitle = ({ children, ...rest }: GradientTitleProps) => {
  const { colors } = useThemeValues();

  return (
    <Text
      fontSize={{ base: '2xl', md: '3xl' }}
      fontWeight="bold"
      bgGradient={colors.titleGradient}
      bgClip="text"
      textAlign="center"
      position="relative"
      zIndex={1}
      letterSpacing="tight"
      {...rest}
    >
      {children}
    </Text>
  );
};
