import { Flex, Text } from '@chakra-ui/react';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

import { Button, ButtonProps } from './Button';

export interface SidebarIconButtonProps extends Omit<ButtonProps, 'children'> {
  icon: LucideIcon;
  children: ReactNode;
}

export function SidebarIconButton({
  icon: Icon,
  children,
  size = 'sm',
  w = 'full',
  ...rest
}: SidebarIconButtonProps) {
  return (
    <Button size={size} w={w} {...rest}>
      <Flex align="center">
        <Icon size={14} style={{ marginRight: '8px' }} />
        <Text fontSize="sm" fontWeight="medium">
          {children}
        </Text>
      </Flex>
    </Button>
  );
}
