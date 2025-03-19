import { useThemeValues } from '@/components/ui/providers';
import { Box, BoxProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface SectionProps extends Omit<BoxProps, 'borderTop'> {
  children: ReactNode;
  accentColor?: string;
  showBorder?: boolean;
  borderWidth?: string;
  animate?: boolean;
}

export const Section = ({
  children,
  accentColor,
  showBorder = true,
  borderWidth = '4px',
  animate = false,
  mb = 12,
  p = { base: 4, md: 10 },
  borderRadius = 'xl',
  width = '100%',
  ...rest
}: SectionProps) => {
  const { colors, elementStyles } = useThemeValues();

  const borderColor = accentColor || colors.accentColor;

  return (
    <Box
      mb={mb}
      bg={colors.contentBgColor}
      p={p}
      borderRadius={borderRadius}
      boxShadow={elementStyles.boxShadowXl}
      width={width}
      position="relative"
      borderTop={showBorder ? `${borderWidth} solid` : undefined}
      borderColor={showBorder ? borderColor : undefined}
      transform={animate ? 'translateY(0)' : undefined}
      transition={animate ? 'transform 0.3s ease' : undefined}
      _hover={animate ? { transform: 'translateY(-5px)' } : undefined}
      {...rest}
    >
      {children}
    </Box>
  );
};
