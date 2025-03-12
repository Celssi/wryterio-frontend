import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Link as ChakraLink, Container, Flex, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { ReactNode } from 'react';

interface FooterProps {
  onOpenCookieSettings?: () => void;
}

export const Footer = ({ onOpenCookieSettings }: FooterProps) => {
  const { t } = useLocalization();
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();

  const year = new Date().getFullYear();

  return (
    <Box
      as="footer"
      py={8}
      px={4}
      borderTop="1px"
      borderColor={colorMode === 'light' ? 'gray.200' : 'gray.700'}
      bg={colorMode === 'light' ? 'gray.50' : 'gray.900'}
      width="100%"
    >
      <Container maxWidth="100vw" width="100%">
        <Flex direction="column" justify="center" align="center" gap={6} width="100%">
          {/* Links row - first line */}
          <Flex
            gap={{ base: 4, md: 8 }}
            flexWrap="wrap"
            justify="center"
            align="center"
            width="100%"
          >
            <FooterLink href="/" colorMode={colorMode} accentColor={colors.accentColor}>
              {t('nav.home')}
            </FooterLink>

            <FooterLink href="/editor" colorMode={colorMode} accentColor={colors.accentColor}>
              {t('nav.editor')}
            </FooterLink>

            <FooterLink href="/about" colorMode={colorMode} accentColor={colors.accentColor}>
              {t('nav.about')}
            </FooterLink>

            <FooterLink
              href="/privacy-policy"
              colorMode={colorMode}
              accentColor={colors.accentColor}
            >
              {t('footer.privacyPolicy')}
            </FooterLink>

            <FooterLink
              href="/cookie-policy"
              colorMode={colorMode}
              accentColor={colors.accentColor}
            >
              {t('footer.cookiePolicy')}
            </FooterLink>

            {onOpenCookieSettings && (
              <ChakraLink
                fontSize="sm"
                fontWeight="medium"
                px={2}
                py={1}
                borderRadius="md"
                color={colorMode === 'light' ? 'gray.600' : 'gray.400'}
                _hover={{
                  color: colors.accentColor,
                  bg: colorMode === 'light' ? 'gray.100' : 'gray.800',
                }}
                onClick={onOpenCookieSettings}
                cursor="pointer"
                transition="all 0.2s"
              >
                {t('footer.cookieSettings')}
              </ChakraLink>
            )}
          </Flex>

          {/* Copyright text - second line */}
          <Text
            fontSize="sm"
            color={colorMode === 'light' ? 'gray.600' : 'gray.400'}
            textAlign="center"
            width="100%"
          >
            © {year} Wryterio. {t('footer.allRightsReserved')}
          </Text>
        </Flex>
      </Container>
    </Box>
  );
};

type FooterLinkProps = {
  href: string;
  children: ReactNode;
  colorMode: string;
  accentColor: string;
};

const FooterLink = ({ href, children, colorMode, accentColor }: FooterLinkProps) => (
  <Link href={href} legacyBehavior={false} passHref={false}>
    <ChakraLink
      as="span"
      fontSize="sm"
      fontWeight="medium"
      px={2}
      py={1}
      borderRadius="md"
      color={colorMode === 'light' ? 'gray.600' : 'gray.400'}
      _hover={{
        color: accentColor,
        bg: colorMode === 'light' ? 'gray.100' : 'gray.800',
      }}
      transition="all 0.2s"
    >
      {children}
    </ChakraLink>
  </Link>
);
