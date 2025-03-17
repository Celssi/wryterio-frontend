import { TitleLink } from '@/components/ui/navigation/TitleLink';
import { Tagline } from '@/components/ui/typography/Tagline';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, BoxProps, Flex } from '@chakra-ui/react';

export interface HeaderProps extends BoxProps {
  variant?: 'full' | 'compact';
  showTagline?: boolean;
  layout?: 'centered' | 'split';
  title?: string;
  subtitle?: string;
  titleLink?: string;
}

export const Header = ({
  variant = 'full',
  showTagline = true,
  layout = 'split',
  title,
  subtitle,
  titleLink = '/',
  ...props
}: HeaderProps) => {
  const { t } = useLocalization();
  const isCompact = variant === 'compact';
  const isCentered = layout === 'centered';

  // Use translations for default values if not provided
  const translatedTitle = title || t('app.name');
  const translatedSubtitle = subtitle || t('app.description');

  return (
    <Box
      position="relative"
      width="100%"
      mt={{ base: 20, md: 10 }}
      mb={{ base: 8, md: 16 }}
      {...props}
    >
      {/* Conditionally render either split or centered layout */}
      {isCentered ? (
        // Centered layout for landing page
        <Box textAlign="center" mb={isCompact ? 4 : 6} mt={isCompact ? 10 : { base: 6, md: 20 }}>
          <TitleLink title={translatedTitle} titleLink={titleLink} isCompact={isCompact} />

          {/* Tagline for centered layout */}
          <Tagline visible={showTagline && !isCompact} subtitle={translatedSubtitle} />
        </Box>
      ) : (
        // Split layout with Flex (for dashboard/editor pages)
        <Flex
          width="100%"
          justifyContent="space-between"
          alignItems="center"
          mb={isCompact ? 4 : 6}
        >
          <Box flexGrow={1} textAlign="center">
            <TitleLink title={translatedTitle} titleLink={titleLink} isCompact={isCompact} />
          </Box>
        </Flex>
      )}

      <Tagline visible={showTagline && !isCompact && !isCentered} subtitle={translatedSubtitle} />
    </Box>
  );
};
