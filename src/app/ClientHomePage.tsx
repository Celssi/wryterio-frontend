'use client';

import HomeContent from '@/components/home/HomeContent';
import { FullPageLoading } from '@/components/ui/feedback';
import { useAuth } from '@/contexts/AuthContext';
import { shouldResumeWriting } from '@/lib/resumeWriting';
import { useEffect, useState } from 'react';

import { redirectToEditor } from './redirectToEditor';

export function ClientHomePage() {
  const { user, loading } = useAuth();
  const [resumeWriting] = useState(shouldResumeWriting);

  useEffect(() => {
    if (!loading && user && resumeWriting) {
      void redirectToEditor();
    }
  }, [loading, user, resumeWriting]);

  if (loading || (user && resumeWriting)) {
    return <FullPageLoading />;
  }

  return <HomeContent />;
}
