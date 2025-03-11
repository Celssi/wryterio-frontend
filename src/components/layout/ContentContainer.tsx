import { Container, ContainerProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

import { useColorMode } from '@/components/ui/providers/ColorMode';

export interface ContentContainerProps extends ContainerProps {
  children: ReactNode;
  withBlur?: boolean;
}

export const ContentContainer = ({
  children,
  withBlur = true,
  ...props
}: ContentContainerProps) => {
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
