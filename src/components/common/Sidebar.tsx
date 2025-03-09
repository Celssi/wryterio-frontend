import { Box, BoxProps } from '@chakra-ui/react';
import { useColorMode } from '@/components/ui/color-mode';
import { useThemeValues } from '@/components/ui/color-mode';
import { ReactNode } from 'react';
import { X } from 'lucide-react';

export interface SidebarProps extends BoxProps {
  children: ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = ({
  children,
  isOpen = true,
  onClose,
  ...props
}: SidebarProps) => {
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  
  return (
    <Box 
      w={{ base: "250px", lg: "280px" }}
      h={props.h || "100%"}
      p={5} 
      borderRight="1px" 
      borderColor={colors.borderColor}
      bg={colors.sidebarBg}
      overflowY="auto"
      boxShadow={elementStyles.boxShadowLg}
      position={{ base: "fixed", md: "relative" }}
      left={{ base: isOpen ? "0" : "-100%", md: "0" }}
      zIndex="10"
      backgroundImage={elementStyles.sidebarGradient}
      transition="left 0.3s ease-in-out"
      _after={{
        content: '""',
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: '1px',
        bgGradient: 'linear(to-b, transparent, teal.500, transparent)',
        opacity: colorMode === 'dark' ? 0.3 : 0.15
      }}
      {...props}
    >
      {/* Sidebar close button - only on mobile */}
      {onClose && (
        <Box 
          display={{ base: "flex", md: "none" }}
          position="absolute"
          top="1rem"
          right="1rem"
          zIndex="11"
          onClick={onClose}
          p={2}
          borderRadius="md"
          cursor="pointer"
          transition="all 0.2s"
        >
          <X size={24} color={colorMode === 'dark' ? 'white' : 'black'} />
        </Box>
      )}
      
      {children}
    </Box>
  );
}; 