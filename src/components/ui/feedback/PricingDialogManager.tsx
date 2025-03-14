'use client';

import { PricingDialog } from '@/components';
import { dialogService } from '@/services';
import { observer } from 'mobx-react-lite';
import { useRef } from 'react';

/**
 * Data that can be passed to the pricing dialog
 */
export interface PricingDialogData {
  limitType?: 'book' | 'chapter';
}

/**
 * Component to manage the pricing dialog state
 * This connects the dialog service with the actual dialog component
 */
export const PricingDialogManager = observer(() => {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = dialogService.isDialogOpen('pricing');
  const dialogData = dialogService.getDialogData<PricingDialogData>('pricing');

  // Handle closing the dialog
  const handleClose = () => {
    dialogService.closeDialog('pricing');
  };

  return (
    <PricingDialog
      isOpen={isOpen}
      onClose={handleClose}
      cancelRef={cancelButtonRef}
      limitType={dialogData?.limitType}
    />
  );
});
