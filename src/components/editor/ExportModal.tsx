'use client';

import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import {
  exportToDocx,
  exportToEpub,
  exportToMarkdown,
  exportToPdf,
} from '@/services/exportService';
import { useBookStateStore } from '@/stores';
import { exportErrorMessage } from '@/utils/exportErrorMessage';
import { Box, Dialog, Flex, Stack, Text } from '@chakra-ui/react';
import { AlertCircle, CheckCircle2, Download, FileDown, Loader2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { useState } from 'react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportFormat = 'docx' | 'pdf' | 'epub' | 'markdown';
type ExportStatus = 'idle' | 'exporting' | 'success' | 'error';

const STATUS_STYLE: Record<
  ExportStatus,
  { bg: string; accent: string; icon: typeof Download; spin?: boolean }
> = {
  idle: { bg: 'var(--wr-accent-subtle)', accent: 'var(--wr-accent)', icon: Download },
  exporting: {
    bg: 'var(--wr-accent-subtle)',
    accent: 'var(--wr-accent)',
    icon: Loader2,
    spin: true,
  },
  success: { bg: 'var(--wr-success-subtle)', accent: 'var(--wr-success)', icon: CheckCircle2 },
  error: { bg: 'var(--wr-danger-subtle)', accent: 'var(--wr-danger)', icon: AlertCircle },
};

export const ExportModal = observer(({ isOpen, onClose }: ExportModalProps) => {
  const bookStateStore = useBookStateStore();
  const { t } = useLocalization();

  const headerBg = 'var(--wr-accent-subtle)';
  const headerAccent = 'var(--wr-accent-subtle-hover)';
  const headerText = 'var(--wr-accent)';

  const [format, setFormat] = useState<ExportFormat>('docx');
  const [status, setStatus] = useState<ExportStatus>('idle');
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const isExporting = status === 'exporting';
  const toast = useToast();

  const handleClose = () => {
    if (isExporting) return;
    setStatus('idle');
    setErrorDetail(null);
    onClose();
  };

  const handleExport = async () => {
    if (!bookStateStore.currentBook) return;

    setStatus('exporting');
    setErrorDetail(null);
    try {
      const book = bookStateStore.currentBook;

      if (format === 'docx') {
        await exportToDocx(book);
      } else if (format === 'pdf') {
        await exportToPdf(book);
      } else if (format === 'epub') {
        await exportToEpub(book);
      } else if (format === 'markdown') {
        await exportToMarkdown(book);
      }

      setStatus('success');
      toast.success(t('editor.export.successToastTitle'), t('editor.export.successToastMessage'));
    } catch (error) {
      console.error('Export error:', error);
      const detail = exportErrorMessage(error, t('editor.export.errorToastMessage'));
      setErrorDetail(detail);
      setStatus('error');
      toast.error(t('editor.export.errorToastTitle'), detail);
    }
  };

  const formatOptions: { value: ExportFormat; label: string }[] = [
    { value: 'docx', label: t('editor.export.formatDocx') },
    { value: 'pdf', label: t('editor.export.formatPdf') },
    { value: 'epub', label: t('editor.export.formatEpub') },
    { value: 'markdown', label: t('editor.export.formatMarkdown') },
  ];
  const formatLabel = formatOptions.find(option => option.value === format)?.label ?? format;
  const statusStyle = STATUS_STYLE[status];
  const StatusIcon = statusStyle.icon;
  const statusText = {
    idle: t('editor.export.statusIdle', { format: formatLabel }),
    exporting: t('editor.export.statusExporting', { format: formatLabel }),
    success: t('editor.export.statusSuccess'),
    error: errorDetail || t('editor.export.statusError'),
  }[status];

  return (
    <DialogWrapper isOpen={isOpen} onClose={handleClose} pt={{ base: '2vh', md: '10vh' }}>
      <DialogHeader
        title={t('editor.export.title')}
        icon={FileDown}
        onClose={handleClose}
        bg={headerBg}
        iconBg={headerAccent}
        iconColor={headerText}
        color={headerText}
        borderBottomColor={headerAccent}
      />

      <Box px={6} py={5}>
        <Dialog.Body p={0} mb={5} gap={4} display="flex" flexDirection="column">
          <Text fontWeight="medium" fontSize="md" mb={4}>
            {t('editor.export.description')}
          </Text>

          <Box>
            <Text fontWeight="medium" mb={2}>
              {t('editor.export.formatLabel')}
            </Text>
            <Stack direction="column" gap={2}>
              {formatOptions.map(option => (
                <Box key={option.value} display="flex" alignItems="center">
                  <input
                    type="radio"
                    name="format"
                    value={option.value}
                    checked={format === option.value}
                    disabled={isExporting}
                    onChange={() => {
                      setFormat(option.value);
                      setStatus('idle');
                      setErrorDetail(null);
                    }}
                    aria-label={option.label}
                    style={{ marginRight: '8px' }}
                  />
                  <Text>{option.label}</Text>
                </Box>
              ))}
            </Stack>
          </Box>

          <Box
            p={3}
            bg={statusStyle.bg}
            borderRadius="md"
            borderLeftWidth="4px"
            borderLeftStyle="solid"
            borderLeftColor={statusStyle.accent}
            my={4}
            role={status === 'error' ? 'alert' : 'status'}
            aria-live={status === 'error' ? 'assertive' : 'polite'}
            data-export-status={status}
          >
            <Flex align="center" gap={2}>
              <Box
                as="span"
                display="inline-flex"
                flexShrink={0}
                className={statusStyle.spin ? 'wr-spin' : undefined}
              >
                <StatusIcon size={16} color={statusStyle.accent} aria-hidden />
              </Box>
              <Text fontWeight="bold" fontSize="sm" color={statusStyle.accent}>
                {statusText}
              </Text>
            </Flex>
          </Box>
        </Dialog.Body>

        <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
          <DialogActionButton
            onClick={handleExport}
            loading={isExporting}
            disabled={!bookStateStore.currentBook || isExporting}
          >
            {status === 'success' || status === 'error'
              ? t('editor.export.exportAgain')
              : t('editor.export.exportButton')}
          </DialogActionButton>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
});
