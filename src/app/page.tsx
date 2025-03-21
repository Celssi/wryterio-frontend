'use client';

import HomeContent from '@/components/home/HomeContent';
import { useAuth } from '@/contexts/AuthContext';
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

  // If still loading, don't render the page content yet
  if (loading) {
    return null; // Or a loading spinner if preferred
  }

  return <HomeContent />;
}
