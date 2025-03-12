'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Box, Flex, Text } from '@chakra-ui/react';
import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { Button } from '@/components/ui/buttons';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { colors, elementStyles } = useThemeValues();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <Box 
      position="fixed" 
      top={0} 
      left={0} 
      right={0} 
      zIndex={10}
      py={3}
      px={5}
      bgGradient={elementStyles.headerGradient}
      backdropFilter="blur(8px)"
      boxShadow={elementStyles.boxShadowMd}
    >
      <Flex justify="space-between" align="center" maxW="container.xl" mx="auto">
        <Link href="/" passHref>
          <Text 
            fontSize="xl" 
            fontWeight="bold" 
            color={colors.accentColor}
            cursor="pointer"
          >
            Wryterio
          </Text>
        </Link>
        
        <Flex gap={4} align="center">
          {user ? (
            <>
              <Text color={colors.textColor} fontSize="sm">
                {user.email}
              </Text>
              <Link href="/editor" passHref>
                <Button variant="ghost" size="sm">
                  Editor
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
              >
                <Flex align="center" gap={2}>
                  <LogOut size={16} />
                  <Text>Logout</Text>
                </Flex>
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" passHref>
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register" passHref>
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}; 