import { Container, ContainerProps } from '@chakra-ui/react';
import { useColorMode } from '@/components/ui/color-mode';
import { useThemeValues } from '@/components/ui/color-mode';
import { ReactNode } from 'react';

export interface ContentContainerProps extends ContainerProps {
  children: ReactNode;
  withBlur?: boolean;
}

export const ContentContainer = ({
  children,
  withBlur = true,
  ...props
}: ContentContainerProps) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  
  return (
    <Container
      maxW={props.maxW || 'container.xl'}
      py={props.py || 20}
      centerContent
      position="relative"
      zIndex="3"
      backdropFilter={withBlur ? (colorMode === 'dark' ? 'blur(4px)' : 'blur(5px)') : undefined}
      borderRadius="xl"
      px={props.px || { base: 6, md: 12 }}
      {...props}
    >
      {children}
    </Container>
  );
}; 