'use client';

import { FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { FC, ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <FullPageLoading />;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
};
