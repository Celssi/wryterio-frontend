'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'minimal';
  fontSize?: string;
  textTransform?: string;
}

export const NavLink = ({
  href,
  children,
  onClick,
  variant = 'primary',
  fontSize = 'sm',
  textTransform = 'uppercase',
}: NavLinkProps) => {
  const pathname = usePathname();
  const isActive = pathname === href;
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const isDark = colorMode === 'dark';

  // Variant styles
  const variantStyles = {
    primary: {
      color: isActive ? (isDark ? 'cyan.400' : 'cyan.600') : isDark ? 'whiteAlpha.900' : 'gray.700',
      _hover: {
        color: isDark ? 'cyan.400' : 'cyan.600',
        bg: isDark ? 'whiteAlpha.200' : 'gray.100',
      },
      px: 4,
      py: 2,
      borderRadius: 'md',
    },
    secondary: {
      color: isActive ? colors.accentColor : colors.textColor,
      _hover: {
        color: colors.accentColor,
        textDecoration: 'none',
        transform: 'translateY(-1px)',
      },
      px: 2,
      py: 1,
    },
    minimal: {
      color: isActive ? colors.accentColor : colors.textColor,
      _hover: {
        color: colors.accentColor,
      },
      p: 0,
    },
  };

  return (
    <ChakraLink
      as={Link}
      href={href}
      onClick={onClick}
      fontWeight={isActive ? 'bold' : 'normal'}
      fontSize={fontSize}
      textTransform={textTransform}
      letterSpacing="wide"
      display="inline-flex"
      alignItems="center"
      textDecoration="none"
      transition="all 0.2s"
      {...variantStyles[variant]}
    >
      {children}
    </ChakraLink>
  );
};
