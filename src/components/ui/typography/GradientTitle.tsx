import { useThemeValues } from '@/components/ui/providers';
import { Text, TextProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

/**
 * Brand title (solid ink with the manuscript serif; the gradient was retired)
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
      color={colors.headingColor}
      fontFamily="manuscript"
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
