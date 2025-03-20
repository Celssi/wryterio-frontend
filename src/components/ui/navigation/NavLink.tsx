'use client';

import { useThemeValues } from '@/components/ui/providers';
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
  const { colors } = useThemeValues();

  // Variant styles
  const variantStyles = {
    primary: {
      color: isActive ? colors.accentColor : colors.textColor,
      _hover: {
        color: colors.accentColor,
        bg: colors.inactiveItemHoverBg,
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
