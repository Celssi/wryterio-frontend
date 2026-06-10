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
  source?: 'profile' | 'limit';
}

function closePricingDialog() {
  dialogService.closeDialog('pricing');
}

/**
 * Component to manage the pricing dialog state
 * This connects the dialog service with the actual dialog component
 */
export const PricingDialogManager = observer(() => {
  // Create a ref for the cancel button
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = dialogService.isDialogOpen('pricing');
  const dialogData = dialogService.getDialogData<PricingDialogData>('pricing') || {
    source: 'limit',
  };

  return (
    <PricingDialog
      isOpen={isOpen}
      onCloseAction={closePricingDialog}
      cancelRef={cancelButtonRef}
      limitType={dialogData?.limitType}
      source={dialogData?.source}
    />
  );
});
