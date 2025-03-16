import { useColorMode } from '@/components/ui/providers/ColorMode';
import { Container, ContainerProps } from '@chakra-ui/react';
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
  const { colorMode } = useColorMode();

  return (
    <Container
      maxW={props.maxW || '1200px'}
      mx="auto"
      px={{ base: 4, md: 6, lg: 8 }}
      py={{ base: 4, md: 6 }}
      position="relative"
      zIndex="3"
      backdropFilter={withBlur ? (colorMode === 'dark' ? 'blur(4px)' : 'blur(5px)') : undefined}
      borderRadius="xl"
      {...props}
    >
      {children}
    </Container>
  );
};
