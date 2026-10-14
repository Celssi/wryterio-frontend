'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { Tooltip } from '@/components/ui';
import { Button, ButtonProps, Text } from '@chakra-ui/react';
import { m } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface IconButtonProps extends ButtonProps {
  icon: LucideIcon;
  href?: string;
  isActive?: boolean;
  label?: string;
  animation?: string;
}

function resolveAccessibleLabel(ariaLabel?: unknown, title?: unknown) {
  if (typeof ariaLabel === 'string' && ariaLabel) return ariaLabel;
  if (typeof title === 'string' && title) return title;
  return undefined;
}

function IconButtonGlyph({
  Icon,
  label,
  isActive,
  isPulsing,
}: {
  Icon: LucideIcon;
  label?: string;
  isActive: boolean;
  isPulsing: boolean;
}) {
  const inner = (
    <>
      <Icon size={16} />
      {label && (
        <Text color={isActive ? 'white' : undefined} fontWeight={isActive ? 'semibold' : 'normal'}>
          {label}
        </Text>
      )}
    </>
  );

  if (!isPulsing) return inner;

  return (
    <m.span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: label ? 4 : 0,
      }}
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
    >
      {inner}
    </m.span>
  );
}

export const IconButton = ({
  icon: Icon,
  href,
  isActive = false,
  label,
  animation,
  title,
  'aria-label': ariaLabel,
  ...props
}: IconButtonProps) => {
  const { isDark } = useColorModeHelpers();
  const accessibleLabel = resolveAccessibleLabel(ariaLabel, title);

  const buttonContent = (
    <Tooltip content={accessibleLabel} disabled={!accessibleLabel || Boolean(label)}>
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
        aria-label={accessibleLabel}
        _hover={{
          bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
        }}
        {...props}
      >
        <IconButtonGlyph
          Icon={Icon}
          label={label}
          isActive={isActive}
          isPulsing={animation === 'pulse'}
        />
      </Button>
    </Tooltip>
  );

  if (href) {
    return (
      <Link href={href} passHref>
        {buttonContent}
      </Link>
    );
  }

  return buttonContent;
};
