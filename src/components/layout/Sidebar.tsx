import { useColorMode, useThemeValues } from '@/components/ui';
import { Box, BoxProps, Flex } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { ReactNode } from 'react';

export interface SidebarProps extends BoxProps {
  children: ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = ({ children, isOpen = true, onClose, ...props }: SidebarProps) => {
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  return (
    <Box
      w={{ base: '100%', md: '300px', lg: '400px' }}
      h={props.h || '100%'}
      p={5}
      borderRight="1px"
      borderColor={colors.borderColor}
      bg={colors.sidebarBg}
      backdropFilter="blur(10px)"
      boxShadow={elementStyles.boxShadowLg}
      position={{ base: 'fixed', md: 'relative' }}
      left={{ base: isOpen ? '0' : '-100%', md: '0' }}
      zIndex="10"
      backgroundImage={elementStyles.sidebarGradient}
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      overflow="hidden"
      _before={{
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '1px',
        bgGradient: 'linear(to-r, transparent, teal.400, transparent)',
        opacity: isDark ? 0.4 : 0.2,
      }}
      _after={{
        content: '""',
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: '1px',
        bgGradient: 'linear(to-b, transparent, teal.500, transparent)',
        opacity: isDark ? 0.3 : 0.15,
      }}
      {...props}
    >
      {onClose && (
        <Flex
          display={{ base: 'flex', md: 'none' }}
          position="absolute"
          top="1rem"
          right="1rem"
          zIndex="11"
          onClick={onClose}
          p={2}
          borderRadius="md"
          cursor="pointer"
          transition="all 0.2s"
          bg={isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'}
          _hover={{
            bg: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)',
            transform: 'none',
          }}
          backdropFilter="blur(5px)"
        >
          <X size={24} color={isDark ? 'white' : 'black'} />
        </Flex>
      )}

      <Flex
        direction="column"
        h="100%"
        css={{
          '&::-webkit-scrollbar': {
            width: '4px',
          },
          '&::-webkit-scrollbar-track': {
            width: '6px',
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: isDark ? 'rgba(79, 209, 197, 0.3)' : 'rgba(49, 151, 149, 0.2)',
            borderRadius: '24px',
          },
        }}
        overflowY="auto"
        overflowX="hidden"
        width="100%"
        pr={1}
      >
        {children}
      </Flex>
    </Box>
  );
};
