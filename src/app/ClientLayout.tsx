'use client';

import { CookieConsentRef } from '@/components/cookies';
import { Footer } from '@/components/layout';
import { Navbar } from '@/components/ui';
import { useApplicationTracking } from '@/hooks';
import { pageEnterTransition } from '@/lib/motion';
import { WithChildren } from '@/models';
import { LogCategory } from '@/services';
import { trackFunction, usePageNavigationTracking } from '@/utils/tracking';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { type CSSProperties, useCallback, useRef } from 'react';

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
  const cookieConsentRef = useRef<CookieConsentRef>(null);
  const pathname = usePathname();

  // Use the application tracking hook
  useApplicationTracking();

  // Use the new hook for tracking page navigation automatically
  usePageNavigationTracking();

  // Use tracked functions for cookie related callbacks
  const handleOpenCookieSettings = trackFunction(
    () => {
      cookieConsentRef.current?.openSettings();
    },
    'cookie_settings_open',
    LogCategory.USER_ACTION
  );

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

  const editorShellStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100dvh',
    maxHeight: '100dvh',
    overflow: 'hidden',
  };

  const editorMainStyle: CSSProperties = {
    flex: 1,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };

  return (
    <div
      className={isEditorRoute ? undefined : 'flex min-h-screen flex-col'}
      style={isEditorRoute ? editorShellStyle : undefined}
    >
      <Navbar />
      <motion.main
        key={pathname}
        className={isEditorRoute ? undefined : 'mt-16 flex flex-grow flex-col'}
        style={isEditorRoute ? editorMainStyle : undefined}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={pageEnterTransition}
      >
        {children}
      </motion.main>
      <Footer onOpenCookieSettings={handleOpenCookieSettings} />
      <CookieConsent
        ref={cookieConsentRef}
        onAccept={handleAcceptCookies}
        onReject={handleRejectCookies}
      />
      <PricingDialogManager />
    </div>
  );
}
