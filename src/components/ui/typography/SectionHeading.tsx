import { Heading, HeadingProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';

export interface SectionHeadingProps extends HeadingProps {
  children: ReactNode;
  withDecoration?: boolean;
}

export const SectionHeading = ({
  children,
  withDecoration = true,
  ...props
}: SectionHeadingProps) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();

  return (
    <Heading
      as={props.as || 'h2'}
      size={props.size || 'xl'}
      mb={props.mb || 16}
      textAlign={props.textAlign || 'center'}
      color={props.color || (colorMode === 'dark' ? colors.headingColor : 'rgba(30, 60, 110, 0.9)')}
      textShadow={colorMode === 'dark' ? '0 2px 4px rgba(0,0,0,0.3)' : '0 1px 2px rgba(0,0,0,0.1)'}
      position="relative"
      _after={
        withDecoration
          ? {
              content: '""',
              display: 'block',
              width: '60px',
              height: '4px',
              borderRadius: 'full',
              bg: colorMode === 'dark' ? colors.accentColor : 'rgba(70, 160, 200, 0.8)',
              mx: 'auto',
              mt: '2',
              boxShadow: colorMode === 'dark' ? 'none' : '0 0 10px rgba(70, 160, 200, 0.4)',
            }
          : undefined
      }
      {...props}
    >
      {children}
    </Heading>
  );
};
