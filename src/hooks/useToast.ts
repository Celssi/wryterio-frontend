'use client';

import { useAlert } from '@/components/ui/feedback/Alert';
import { toastService, ToastType } from '@/services';
import { useEffect } from 'react';

/**
 * Hook for using the toast service in components
 *
 * This hook registers the alert component's show function with the toast service
 * and returns the toast service for use in components.
 */
export function useToast() {
  const { showAlert } = useAlert();

  useEffect(() => {
    const showToast = (title: string, message: string, type: ToastType) => {
      showAlert(message, type, title);
    };

    toastService.registerToastHandler(showToast);
  }, [showAlert]);

  return toastService;
}
