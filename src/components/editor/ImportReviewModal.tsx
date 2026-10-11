'use client';

import { DialogWrapper } from '@/components/ui';
import { Book } from '@/models';
import { ImportChange, ImportReviewResult } from '@/services/importDiffService';

import { ImportReviewContent } from './ImportReviewContent';
import { IMPORT_REVIEW_MODAL_MAX_W, IMPORT_REVIEW_MODAL_PT } from './importReviewLayout';

interface ImportReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  changes: ImportChange[];
  importedBook: Book;
  onComplete: (result: ImportReviewResult) => Promise<void>;
}

function reviewSessionKey(changes: ImportChange[]) {
  return changes.map(change => change.id).join('|');
}

export function ImportReviewModal({
  isOpen,
  onClose,
  changes,
  onComplete,
}: ImportReviewModalProps) {
  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={onClose}
      maxW={IMPORT_REVIEW_MODAL_MAX_W}
      pt={IMPORT_REVIEW_MODAL_PT}
    >
      <ImportReviewContent
        key={reviewSessionKey(changes)}
        changes={changes}
        onComplete={onComplete}
        onClose={onClose}
      />
    </DialogWrapper>
  );
}
