'use client';

import HomeContent from '@/components/home/HomeContent';
import { FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';

export function ClientHomePage() {
  const { loading } = useAuth();

  if (loading) {
    return <FullPageLoading />;
  }

  return <HomeContent />;
}
