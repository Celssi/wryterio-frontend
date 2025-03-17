import { useAuth } from '@/contexts/AuthContext';
import { Box, Button, Flex, Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode, useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { useLocalization } from '@/hooks/useLocalization';
import { LanguageSelector } from '@/components/ui/controls';
import { ColorModeButton, useColorMode } from '@/components/ui/providers/ColorMode';

const NavLink = ({
  href,
  children,
  onClick,
}: {
  href: string;
  children: ReactNode;
  onClick?: () => void;
}) => {
  const pathname = usePathname();
  const isActive = pathname === href;
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  return (
    <ChakraLink
      as={Link}
      href={href}
      onClick={onClick}
      color={isActive 
        ? isDark ? 'cyan.400' : 'cyan.600'
        : isDark ? 'whiteAlpha.900' : 'gray.700'
      }
      _hover={{
        color: isDark ? 'cyan.400' : 'cyan.600',
        bg: isDark ? 'whiteAlpha.200' : 'gray.100'
      }}
      fontWeight={isActive ? 'bold' : 'normal'}
      fontSize="sm"
      textTransform="uppercase"
      letterSpacing="wide"
      display="inline-flex"
      alignItems="center"
      px={4}
      py={2}
      textDecoration="none"
      borderRadius="md"
      transition="all 0.2s"
    >
      {children}
    </ChakraLink>
  );
};

export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useLocalization();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const pathname = usePathname();

  // Don't show navbar on editor page
  if (pathname?.startsWith('/editor')) {
    return null;
  }

  const navItems = [
    { href: '/guide', label: t('nav.guide') },
    { href: '/about', label: t('nav.about') },
    { href: '/', label: t('nav.home') },
    { href: '/blog', label: t('nav.blog') },
    ...(user
      ? [
          { href: '/editor', label: t('nav.editor') },
          { href: '/profile', label: t('nav.profile') },
        ]
      : [{ href: '/pricing', label: t('nav.pricing') }]),
  ];

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <Box
      as="nav"
      position="fixed"
      top={0}
      width="100%"
      bg={isDark ? 'gray.900' : 'white'}
      borderBottom="1px"
      borderColor={isDark ? 'whiteAlpha.100' : 'gray.200'}
      boxShadow={isDark ? 'none' : 'sm'}
      backdropFilter={isDark ? 'blur(10px)' : undefined}
      zIndex={1000}
    >
      <Flex
        maxW="1200px"
        mx="auto"
        px={4}
        h="16"
        alignItems="center"
        justifyContent="space-between"
      >
        <ChakraLink
          as={Link}
          href="/"
          fontWeight="bold"
          fontSize="xl"
          color={isDark ? 'white' : 'gray.800'}
          _hover={{ color: isDark ? 'cyan.400' : 'cyan.600' }}
          textDecoration="none"
        >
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
          aria-label={t('nav.toggleMenu')}
          display={{ base: 'block', md: 'none' }}
          variant="ghost"
          onClick={toggleMobileMenu}
          p={2}
          minW="auto"
          color={isDark ? 'white' : 'gray.700'}
          _hover={{ bg: isDark ? 'whiteAlpha.200' : 'gray.100' }}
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
            bg={isDark ? 'gray.900' : 'white'}
            borderBottom="1px"
            borderColor={isDark ? 'whiteAlpha.100' : 'gray.200'}
            boxShadow={isDark ? 'none' : 'sm'}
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
