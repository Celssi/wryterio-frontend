'use client';

import { Button } from '@/components/ui';
import { PageContainer, Section } from '@/components/ui/base';
import { AuthInlineAlert, FullPageLoading } from '@/components/ui/feedback';
import { openWithSession } from '@/lib/sessionCookie';
import { loggingService } from '@/services';
import { User } from 'firebase/auth';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface SignedInRedirectProps {
  user: User;
  destination: string;
}

/** Shown on the sign-in pages once Firebase has a user: renews the session and moves on. */
export function SignedInRedirect({ user, destination }: SignedInRedirectProps) {
  const [failed, setFailed] = useState(false);
  const t = useTranslations('auth.login');

  useEffect(() => {
    if (failed) return;
    let cancelled = false;

    openWithSession(user, destination).catch((err: unknown) => {
      if (cancelled) return;
      loggingService.error('Opening the session failed', {
        error: err instanceof Error ? err.message : String(err),
      });
      setFailed(true);
    });

    return () => {
      cancelled = true;
    };
  }, [user, destination, failed]);

  if (!failed) {
    return <FullPageLoading fillViewport showSpinner={false} message={t('loading')} />;
  }

  return (
    <PageContainer title={t('title')} maxWidth="prose">
      <Section>
        <AuthInlineAlert variant="error">{t('errors.sessionFailed')}</AuthInlineAlert>
        <Button w="full" onClick={() => setFailed(false)}>
          {t('retryButton')}
        </Button>
      </Section>
    </PageContainer>
  );
}
