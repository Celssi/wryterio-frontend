import { NavLink, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { APP_VERSION } from '@/utils/version';
import { Box, Container, Flex, Text } from '@chakra-ui/react';

interface FooterProps {
  onOpenCookieSettings?: () => void;
}

export const Footer = ({ onOpenCookieSettings }: FooterProps) => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();

  const year = new Date().getFullYear();

  return (
    <Box
      as="footer"
      py={{ base: 3, md: 4 }}
      px={4}
      borderTop="1px"
      borderColor={colors.footerBorderColor}
      bg={colors.footerBg}
      width="100%"
      position="relative"
      mt="auto"
      backgroundImage={colors.footerGradient}
      boxShadow={elementStyles.boxShadowXl}
    >
      <Container width="100%" maxWidth="100vw">
        <Flex
          direction="column"
          justify="center"
          align="center"
          gap={{ base: 1.5, md: 2 }}
          width="100%"
        >
          <Flex
            as="nav"
            aria-label={t('nav.legal')}
            width="100%"
            justify="center"
            align="center"
            flexWrap="wrap"
            gap={{ base: 2, md: 4 }}
            rowGap={2}
          >
            <NavLink href="/privacy-policy" variant="secondary" fontSize="sm" textTransform="none">
              {t('nav.privacyPolicy')}
            </NavLink>
            <NavLink href="/cookie-policy" variant="secondary" fontSize="sm" textTransform="none">
              {t('nav.cookiePolicy')}
            </NavLink>
            <NavLink
              href="#"
              variant="secondary"
              fontSize="sm"
              textTransform="none"
              onClick={onOpenCookieSettings ? () => onOpenCookieSettings() : undefined}
            >
              {t('nav.cookieSettings')}
            </NavLink>
            <NavLink href="/changelog" variant="secondary" fontSize="sm" textTransform="none">
              {t('nav.changelog')}
            </NavLink>
          </Flex>

          <Text color={colors.footerTextColor} fontSize="xs" textAlign="center" lineHeight="short">
            &copy; {year} Wryterio. {t('footer.allRightsReserved')}
            <Text as="span" opacity={0.6}>
              {' · '}v{APP_VERSION}
            </Text>
          </Text>
        </Flex>
      </Container>
    </Box>
  );
};
