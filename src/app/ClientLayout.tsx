'use client';

import { Footer } from '@/components/layout';
import { Navbar } from '@/components/ui';
import { pageEnterTransition } from '@/lib/motion';
import { startPwaUpdates } from '@/lib/pwaUpdate';
import { WithChildren } from '@/models';
import { m } from 'framer-motion';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { type CSSProperties, useCallback, useEffect } from 'react';

const EDITOR_SHELL_STYLE: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100dvh',
  maxHeight: '100dvh',
  overflow: 'hidden',
};

const EDITOR_MAIN_STYLE: CSSProperties = {
  flex: 1,
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

// Dynamically import CookieConsent to avoid SSR issues with localStorage
const CookieConsent = dynamic(() => import('@/components/cookies/CookieConsent'), { ssr: false });

// Lazily load PricingDialogManager to reduce initial JS on all routes (including blog)
const PricingDialogManager = dynamic(
  () => import('@/components/ui').then(mod => mod.PricingDialogManager),
  {
    ssr: false,
  }
);

export default function ClientLayout({ children }: WithChildren) {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    startPwaUpdates({ registerWorker: false });
  }, []);

  const handleAcceptCookies = useCallback(() => {
    // Dispatch a custom event to notify other components about consent change
    if (typeof window !== 'undefined') {
      const event = new StorageEvent('storage', {
        key: 'cookie-consent',
        newValue: 'accepted',
        storageArea: localStorage,
      });
      window.dispatchEvent(event);
    }
  }, []);

  const handleRejectCookies = useCallback(() => {
    // Dispatch a custom event to notify other components about consent change
    if (typeof window !== 'undefined') {
      const event = new StorageEvent('storage', {
        key: 'cookie-consent',
        newValue: 'rejected',
        storageArea: localStorage,
      });
      window.dispatchEvent(event);
    }
  }, []);

  const isEditorRoute = pathname?.startsWith('/editor') ?? false;

  return (
    <div
      className={isEditorRoute ? undefined : 'flex min-h-screen flex-col'}
      style={isEditorRoute ? EDITOR_SHELL_STYLE : undefined}
    >
      <Navbar />
      <m.main
        key={pathname}
        className={isEditorRoute ? undefined : 'mt-16 flex flex-grow flex-col'}
        style={isEditorRoute ? EDITOR_MAIN_STYLE : undefined}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={pageEnterTransition}
      >
        {children}
      </m.main>
      <Footer />
      <CookieConsent onAccept={handleAcceptCookies} onReject={handleRejectCookies} />
      <PricingDialogManager />
    </div>
  );
}
