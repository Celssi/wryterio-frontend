import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Container, Flex, Text } from '@chakra-ui/react';
import NextLink from 'next/link';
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
      py={6}
      px={4}
      borderTop="1px"
      borderColor={colorMode === 'light' ? 'gray.200' : 'gray.700'}
      bg={colorMode === 'light' ? 'gray.50' : 'gray.900'}
      width="100%"
      position="relative"
      mt="auto"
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

            <FooterLink href="/pricing" colorMode={colorMode} accentColor={colors.accentColor}>
              {t('nav.pricing')}
            </FooterLink>

            <FooterLink href="/profile" colorMode={colorMode} accentColor={colors.accentColor}>
              {t('nav.profile')}
            </FooterLink>

            <FooterLink
              href="/privacy-policy"
              colorMode={colorMode}
              accentColor={colors.accentColor}
            >
              {t('nav.privacyPolicy')}
            </FooterLink>

            <FooterLink
              href="/cookie-policy"
              colorMode={colorMode}
              accentColor={colors.accentColor}
            >
              {t('nav.cookiePolicy')}
            </FooterLink>

            <Text
              as="span"
              onClick={onOpenCookieSettings}
              color={colorMode === 'light' ? 'gray.600' : 'gray.400'}
              _hover={{
                color: colors.accentColor,
                textDecoration: 'none',
              }}
              fontSize="sm"
              cursor="pointer"
              textAlign="center"
            >
              {t('nav.cookieSettings')}
            </Text>
          </Flex>

          {/* Copyright line */}
          <Text
            fontSize="xs"
            color={colorMode === 'light' ? 'gray.600' : 'gray.400'}
            textAlign="center"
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

const FooterLink = ({ href, children, colorMode, accentColor }: FooterLinkProps) => {
  return (
    <NextLink href={href} legacyBehavior={false}>
      <Text
        as="span"
        color={colorMode === 'light' ? 'gray.600' : 'gray.400'}
        _hover={{
          color: accentColor,
          textDecoration: 'none',
        }}
        fontSize="sm"
        textAlign="center"
        cursor="pointer"
      >
        {children}
      </Text>
    </NextLink>
  );
};
