'use client';

import HomeContent from '@/components/home/HomeContent';
import { FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { shouldResumeWriting } from '@/lib/resumeWriting';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function ClientHomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [resumeWriting] = useState(shouldResumeWriting);

  useEffect(() => {
    if (!loading && user && resumeWriting) {
      router.replace('/editor');
    }
  }, [loading, user, resumeWriting, router]);

  if (loading || (user && resumeWriting)) {
    return <FullPageLoading />;
  }

  return <HomeContent />;
}
