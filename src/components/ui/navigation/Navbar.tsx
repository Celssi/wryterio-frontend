'use client';

import { ColorModeButton, LanguageSelector, NavLink, useThemeValues } from '@/components/ui';
import { WryterioMark } from '@/components/ui/elements/WryterioMark';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalization } from '@/hooks';
import { Box, Button, Link as ChakraLink, Flex } from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';

export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useLocalization();
  const { colorMode, colors } = useThemeValues();
  const isDark = colorMode === 'dark';
  const pathname = usePathname();

  // Don't show navbar on editor page
  if (pathname?.startsWith('/editor')) {
    return null;
  }

  const navItems = [
    { href: '/home', label: t('nav.home') },
    { href: '/blog', label: t('nav.blog') },
    ...(user
      ? [
          { href: '/editor', label: t('nav.editor') },
          { href: '/profile', label: t('nav.profile') },
        ]
      : [
          { href: '/pricing', label: t('nav.pricing') },
          { href: '/login', label: t('nav.login') },
        ]),
  ];

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <Box
      as="nav"
      position="fixed"
      top={0}
      width="100%"
      bg={colors.navbarBg}
      borderBottom="1px"
      borderColor={colors.navbarBorderColor}
      boxShadow={colors.navbarBoxShadow}
      backdropFilter={isDark ? 'blur(10px)' : undefined}
      zIndex={1000}
    >
      <Flex maxW="wide" mx="auto" px={4} h="16" alignItems="center" justifyContent="space-between">
        <ChakraLink
          as={Link}
          href="/home"
          fontWeight="bold"
          fontSize="xl"
          color={colors.navbarLogoColor}
          _hover={{ color: colors.navbarLogoHoverColor }}
          textDecoration="none"
          display="inline-flex"
          alignItems="center"
          gap={2}
          fontFamily="manuscript"
        >
          <WryterioMark size={32} />
          {t('app.name')}
        </ChakraLink>

        {/* Desktop Navigation */}
        <Flex display={{ base: 'none', md: 'flex' }} gap={4} alignItems="center">
          {navItems.map(item => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
          <Flex gap={2} ml={4} alignItems="center">
            <LanguageSelector />
            <ColorModeButton variant="outline" borderRadius="md" />
          </Flex>
        </Flex>

        {/* Mobile Navigation Toggle */}
        <Button
          display={{ base: 'block', md: 'none' }}
          variant="ghost"
          onClick={toggleMobileMenu}
          p={2}
          minW="auto"
          color={colors.navbarMobileMenuButtonColor}
          _hover={{ bg: colors.navbarMobileMenuButtonHoverBg }}
        >
          {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </Button>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <Box
            display={{ base: 'block', md: 'none' }}
            position="fixed"
            top="16"
            left={0}
            right={0}
            bg={colors.navbarBg}
            borderBottom="1px"
            borderColor={colors.navbarBorderColor}
            boxShadow={colors.navbarBoxShadow}
            backdropFilter={isDark ? 'blur(10px)' : undefined}
            p={4}
          >
            <Flex direction="column" gap={2}>
              {navItems.map(item => (
                <NavLink key={item.href} href={item.href} onClick={closeMobileMenu}>
                  {item.label}
                </NavLink>
              ))}
              <Flex gap={2} mt={4} justifyContent="center" alignItems="center">
                <LanguageSelector />
                <ColorModeButton variant="outline" borderRadius="md" />
              </Flex>
            </Flex>
          </Box>
        )}
      </Flex>
    </Box>
  );
};
