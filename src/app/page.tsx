'use client';

import HomeContent from '@/components/home/HomeContent';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Container, Spinner } from '@chakra-ui/react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Redirect only if we're at the root path '/' and user is logged in
  useEffect(() => {
    if (!loading && user && pathname === '/') {
      router.push('/editor');
    }
  }, [user, loading, router, pathname]);

  // If still loading, show loading spinner (consistent with ProtectedRoute)
  if (loading) {
    return (
      <Container centerContent py={20}>
        <Box textAlign="center">
          <Spinner size="xl" color="blue.500" mb={4} />
        </Box>
      </Container>
    );
  }

  return <HomeContent />;
}
