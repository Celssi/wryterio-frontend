import { NavLink } from '@/components/ui/navigation/NavLink';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalization } from '@/hooks/useLocalization';
import { APP_VERSION } from '@/utils/version';
import { Box, Container, Flex, Heading, Text, VStack } from '@chakra-ui/react';

interface FooterProps {
  onOpenCookieSettings?: () => void;
}

export const Footer = ({ onOpenCookieSettings }: FooterProps) => {
  const { t } = useLocalization();
  const { colorMode } = useColorMode();
  const { colors, elementStyles } = useThemeValues();
  const { user, logout } = useAuth();

  const year = new Date().getFullYear();

  return (
    <Box
      as="footer"
      py={{ base: 8, md: 12 }}
      px={4}
      borderTop="1px"
      borderColor={colorMode === 'light' ? 'gray.200' : 'gray.700'}
      bg={colorMode === 'light' ? 'gray.50' : 'gray.900'}
      width="100%"
      position="relative"
      mt="auto"
      backgroundImage={
        colorMode === 'light'
          ? 'linear-gradient(to bottom, rgba(240, 245, 250, 0.8) 0%, rgba(255, 255, 255, 0.9) 100%)'
          : 'linear-gradient(to bottom, rgba(20, 25, 35, 0.8) 0%, rgba(15, 20, 30, 0.9) 100%)'
      }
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
            <NavLink href="/" variant="secondary" fontSize="md" textTransform="none">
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
                color={colorMode === 'light' ? 'gray.600' : 'gray.300'}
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
                <NavLink href="/" variant="secondary" fontSize="sm" textTransform="none">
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
                color={colorMode === 'light' ? 'gray.600' : 'gray.300'}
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
                color={colorMode === 'light' ? 'gray.600' : 'gray.300'}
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
          </Flex>

          {/* Custom divider instead of Chakra's Divider */}
          <Box
            width="60%"
            height="1px"
            bg={colorMode === 'light' ? 'gray.200' : 'gray.700'}
            mt={4}
          />

          {/* Copyright info */}
          <Flex alignItems="center" justifyContent="center" flexWrap="wrap" mt={2}>
            <Text
              color={colorMode === 'light' ? 'gray.500' : 'gray.400'}
              fontSize="sm"
              textAlign="center"
            >
              &copy; {year} Wryterio. {t('footer.allRightsReserved')}
            </Text>
          </Flex>

          {/* Version number */}
          <Text
            color={colorMode === 'light' ? 'gray.400' : 'gray.500'}
            fontSize="xs"
            textAlign="center"
          >
            v{APP_VERSION}
          </Text>
        </Flex>
      </Container>
    </Box>
  );
};
