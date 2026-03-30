import { NavLink, useThemeValues } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalization } from '@/hooks';
import { APP_VERSION } from '@/utils/version';
import { Box, Container, Flex, Heading, Text, VStack } from '@chakra-ui/react';

interface FooterProps {
  onOpenCookieSettings?: () => void;
}

export const Footer = ({ onOpenCookieSettings }: FooterProps) => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { user, logout } = useAuth();

  const year = new Date().getFullYear();

  return (
    <Box
      as="footer"
      py={{ base: 8, md: 12 }}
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
          gap={{ base: 4, md: 6 }}
          width="100%"
        >
          {/* Logo and app name */}
          <Box textAlign="center" mb={{ base: 2, md: 4 }}>
            <NavLink href="/home" variant="secondary" fontSize="md" textTransform="none">
              <Heading
                size="md"
                fontWeight="bold"
                color={colors.accentColor}
                _hover={{ transform: 'translateY(-2px)', transition: 'all 0.3s ease' }}
              >
                Wryterio
              </Heading>
            </NavLink>
          </Box>

          {/* Links organized in groups */}
          <Flex
            width="100%"
            justify="center"
            direction={{ base: 'column', md: 'row' }}
            gap={{ base: 10, md: 16 }}
            flexWrap="wrap"
          >
            {/* Main navigation group */}
            <Box minW={{ base: '100%', md: '160px' }}>
              <Heading
                size="xs"
                mb={4}
                color={colors.footerHeadingColor}
                textTransform="uppercase"
                letterSpacing="wider"
                fontWeight="bold"
                position="relative"
                textAlign="center"
                width="100%"
                _after={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-8px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '40px',
                  height: '2px',
                  bg: colors.accentColor,
                }}
              >
                {t('nav.main')}
              </Heading>
              <VStack align="center" gap={3} mt={4} width="100%">
                <NavLink href="/home" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.home')}
                </NavLink>
                <NavLink href="/editor" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.editor')}
                </NavLink>
                <NavLink href="/about" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.about')}
                </NavLink>
                <NavLink href="/guide" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.guide')}
                </NavLink>
                <NavLink href="/pricing" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.pricing')}
                </NavLink>
                <NavLink href="/blog" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.blog')}
                </NavLink>
              </VStack>
            </Box>

            {/* Account group */}
            <Box minW={{ base: '100%', md: '160px' }}>
              <Heading
                size="xs"
                mb={4}
                color={colors.footerHeadingColor}
                textTransform="uppercase"
                letterSpacing="wider"
                fontWeight="bold"
                position="relative"
                textAlign="center"
                width="100%"
                _after={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-8px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '40px',
                  height: '2px',
                  bg: colors.accentColor,
                }}
              >
                {t('nav.account')}
              </Heading>
              <VStack align="center" gap={3} mt={4} width="100%">
                <NavLink href="/profile" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.profile')}
                </NavLink>

                {user ? (
                  <NavLink
                    href="#"
                    variant="secondary"
                    fontSize="sm"
                    textTransform="none"
                    onClick={() => logout()}
                  >
                    {t('nav.logout')}
                  </NavLink>
                ) : (
                  <>
                    <NavLink href="/login" variant="secondary" fontSize="sm" textTransform="none">
                      {t('nav.login')}
                    </NavLink>
                    <NavLink
                      href="/register"
                      variant="secondary"
                      fontSize="sm"
                      textTransform="none"
                    >
                      {t('nav.register')}
                    </NavLink>
                  </>
                )}
              </VStack>
            </Box>

            {/* Legal group */}
            <Box minW={{ base: '100%', md: '160px' }}>
              <Heading
                size="xs"
                mb={4}
                color={colors.footerHeadingColor}
                textTransform="uppercase"
                letterSpacing="wider"
                fontWeight="bold"
                position="relative"
                textAlign="center"
                width="100%"
                _after={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-8px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '40px',
                  height: '2px',
                  bg: colors.accentColor,
                }}
              >
                {t('nav.legal')}
              </Heading>
              <VStack align="center" gap={3} mt={4} width="100%">
                <NavLink
                  href="/privacy-policy"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                >
                  {t('nav.privacyPolicy')}
                </NavLink>
                <NavLink
                  href="/cookie-policy"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                >
                  {t('nav.cookiePolicy')}
                </NavLink>
                <NavLink
                  href="#"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                  onClick={onOpenCookieSettings}
                >
                  {t('nav.cookieSettings')}
                </NavLink>
                <NavLink href="/changelog" variant="secondary" fontSize="sm" textTransform="none">
                  {t('nav.changelog')}
                </NavLink>
              </VStack>
            </Box>

            {/* Other Projects group */}
            <Box minW={{ base: '100%', md: '160px' }}>
              <Heading
                size="xs"
                mb={4}
                color={colors.footerHeadingColor}
                textTransform="uppercase"
                letterSpacing="wider"
                fontWeight="bold"
                position="relative"
                textAlign="center"
                width="100%"
                _after={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-8px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '40px',
                  height: '2px',
                  bg: colors.accentColor,
                }}
              >
                {t('nav.otherProjects')}
              </Heading>
              <VStack align="center" gap={3} mt={4} width="100%">
                <NavLink
                  href="https://journario.com"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                  isExternal
                >
                  Journario — a mindful journal & task app included in your Premium plan.
                </NavLink>
                <NavLink
                  href="https://laurimukkala.com"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                  isExternal
                >
                  LauriMukkala.com — fantasy stories & webbooks included in the same Patreon
                  membership.
                </NavLink>
                <NavLink
                  href="https://esotericwitch.com"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                  isExternal
                >
                  Esoteric Witch
                </NavLink>
                <NavLink
                  href="https://celssi.fi"
                  variant="secondary"
                  fontSize="sm"
                  textTransform="none"
                  isExternal
                >
                  Celssi
                </NavLink>
              </VStack>
            </Box>
          </Flex>

          {/* Custom divider instead of Chakra's Divider */}
          <Box width="60%" height="1px" bg={colors.footerDividerColor} mt={4} />

          {/* Copyright info */}
          <Flex alignItems="center" justifyContent="center" flexWrap="wrap" mt={2}>
            <Text color={colors.footerTextColor} fontSize="sm" textAlign="center">
              &copy; {year} Wryterio. {t('footer.allRightsReserved')}
            </Text>
          </Flex>

          {/* Version number */}
          <Text color={colors.footerTextColor} fontSize="xs" opacity="0.6">
            v{APP_VERSION}
          </Text>
        </Flex>
      </Container>
    </Box>
  );
};
