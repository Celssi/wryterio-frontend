'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Box, Container, Heading, Spinner } from '@chakra-ui/react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <Container centerContent py={20}>
        <Box textAlign="center">
          <Spinner size="xl" color="blue.500" mb={4} />
          <Heading size="md">Loading...</Heading>
        </Box>
      </Container>
    );
  }

  if (!user) {
    return null; // Will redirect to login in useEffect
  }

  return <>{children}</>;
}; 