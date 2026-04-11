'use client';

import { useThemeValues } from '@/components/ui/providers';
import { Link as ChakraLink } from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MouseEvent, ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  variant?: 'primary' | 'secondary' | 'minimal';
  fontSize?: string;
  textTransform?: string;
  isExternal?: boolean;
}

export const NavLink = ({
  href,
  children,
  onClick,
  variant = 'primary',
  fontSize = 'sm',
  textTransform = 'uppercase',
  isExternal = false,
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

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (href === '#') {
      e.preventDefault();
    }
    onClick?.(e);
  };

  return (
    <ChakraLink
      as={isExternal ? 'a' : Link}
      href={href}
      onClick={handleClick}
      fontWeight={isActive ? 'bold' : 'normal'}
      fontSize={fontSize}
      textTransform={textTransform}
      letterSpacing="wide"
      display="inline-flex"
      alignItems="center"
      textDecoration="none"
      transition="all 0.2s"
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      {...variantStyles[variant]}
    >
      {children}
    </ChakraLink>
  );
};
