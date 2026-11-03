import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { SettingsButtons } from '@/components/ui/buttons';
import { Box, BoxProps } from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface PageContainerProps extends BoxProps {
  title?: string;
  subtitle?: string;
  titleLink?: string;
  children: ReactNode;
  maxWidth?: string | number;
  showSettings?: boolean;
  headerLayout?: 'centered' | 'split';
  customHeader?: ReactNode;
}

export const PageContainer = ({
  title,
  subtitle,
  titleLink,
  children,
  maxWidth = 'page',
  showSettings = true,
  headerLayout = 'centered',
  customHeader,
  ...rest
}: PageContainerProps) => {
  return (
    <BackgroundContainer>
      <ContentContainer>
        {showSettings && <SettingsButtons />}

        <Box maxW={maxWidth} mx="auto" px={{ base: 0, sm: 4 }} pb={{ base: 12, md: 20 }} {...rest}>
          {(title || customHeader) && (
            <Box textAlign="center" mb={{ base: 8, md: 16 }} mt={{ base: 6, md: 24 }}>
              {customHeader || (
                <Header
                  layout={headerLayout}
                  title={title}
                  subtitle={subtitle}
                  titleLink={titleLink || '/'}
                />
              )}
            </Box>
          )}

          {children}
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
};
