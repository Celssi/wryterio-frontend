'use client';

import { MarkdownTextarea } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookMetadataStore, useBookStateStore } from '@/stores';
import { Field } from '@chakra-ui/react';
import { ClipboardList } from 'lucide-react';
import { observer } from 'mobx-react';

import { MetadataSection, MetadataTabLayout } from './MetadataLayout';

export const BookMetadataBookPlanTab = observer(() => {
  const { t } = useLocalization();
  const { currentBook } = useBookStateStore();
  const { updateBookPlan } = useBookMetadataStore();

  if (!currentBook) return null;

  const bookPlan = currentBook.bookPlan ?? '';

  const handleChange = (value: string) => {
    updateBookPlan(value);
  };

  return (
    <MetadataTabLayout>
      <MetadataSection
        maxW="page"
        icon={ClipboardList}
        title={t('editor.bookPlan.label')}
        description={t('editor.metadataSections.bookPlanHint')}
      >
        <Field.Root>
          <MarkdownTextarea
            value={bookPlan}
            onChange={e => handleChange(e.target.value)}
            placeholder={t('editor.bookPlan.placeholder')}
            minHeight="400px"
          />
        </Field.Root>
      </MetadataSection>
    </MetadataTabLayout>
  );
});
