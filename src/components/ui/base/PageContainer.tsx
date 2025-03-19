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
  maxWidth = '960px',
  showSettings = true,
  headerLayout = 'centered',
  customHeader,
  ...rest
}: PageContainerProps) => {
  return (
    <BackgroundContainer>
      <ContentContainer>
        {showSettings && <SettingsButtons />}

        <Box maxW={maxWidth} mx="auto" px={4} pb={20} {...rest}>
          {(title || customHeader) && (
            <Box textAlign="center" mb={{ base: 12, md: 16 }} mt={{ base: 10, md: 24 }}>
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
