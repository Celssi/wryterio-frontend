'use client';

import { FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { FC, ReactNode, useEffect } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <FullPageLoading />;
  }

  if (!user) {
    return null; // Will redirect to login page in useEffect
  }

  return <>{children}</>;
};
