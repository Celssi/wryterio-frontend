'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { Button, ButtonProps, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

const pulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

interface IconButtonProps extends ButtonProps {
  icon: LucideIcon;
  href?: string;
  isActive?: boolean;
  label?: string;
  animation?: string;
}

export const IconButton = ({
  icon: Icon,
  href,
  isActive = false,
  label,
  animation,
  ...props
}: IconButtonProps) => {
  const { isDark } = useColorModeHelpers();
  
  const buttonContent = (
    <Button
      display="flex"
      gap={label ? 1 : 0}
      alignItems="center"
      p={2}
      mr={2}
      fontSize={props.size}
      borderRadius="full"
      bg={isActive ? 'teal.500' : 'transparent'}
      border="1px"
      borderColor={isActive ? 'teal.500' : 'gray.300'}
      variant="ghost"
      _hover={{
        bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      }}
      {...(animation && { animation: `${pulseAnimation} 1s infinite` })}
      {...props}
    >
      <Icon size={16} />
      {label && (
        <Text color={isActive ? 'white' : undefined} fontWeight={isActive ? 'semibold' : 'normal'}>
          {label}
        </Text>
      )}
    </Button>
  );

  // If href is provided, wrap with Link
  if (href) {
    return (
      <Link href={href} passHref>
        {buttonContent}
      </Link>
    );
  }

  return buttonContent;
};
