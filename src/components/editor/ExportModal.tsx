'use client';

import { DialogActionButton, DialogHeader, DialogWrapper, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import {
  exportToDocx,
  exportToEpub,
  exportToMarkdown,
  exportToPdf,
} from '@/services/exportService';
import { useBookStateStore } from '@/stores';
import { Box, Dialog, Flex, Stack, Text } from '@chakra-ui/react';
import { Download, FileDown } from 'lucide-react';
import { observer } from 'mobx-react';
import { useState } from 'react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportFormat = 'docx' | 'pdf' | 'epub' | 'markdown';

export const ExportModal = observer(({ isOpen, onClose }: ExportModalProps) => {
  const bookStateStore = useBookStateStore();
  const { t } = useLocalization();
  const { colorMode } = useThemeValues();
  const isDark = colorMode === 'dark';

  const headerBg = isDark ? '#2A4365' : '#EBF8FF';
  const headerAccent = isDark ? '#2C5282' : '#BEE3F8';
  const headerText = isDark ? '#90CDF4' : '#3182CE';

  const [format, setFormat] = useState<ExportFormat>('docx');
  const [isExporting, setIsExporting] = useState(false);
  const toast = useToast();

  const handleExport = async () => {
    if (!bookStateStore.currentBook) return;

    setIsExporting(true);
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

      toast.success(t('editor.export.downloadReady'), 'Your book has been exported successfully');

      onClose();
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Export failed', 'There was an error exporting your book');
    } finally {
      setIsExporting(false);
    }
  };

  const formatOptions: { value: ExportFormat; label: string }[] = [
    { value: 'docx', label: t('editor.export.formatDocx') },
    { value: 'pdf', label: t('editor.export.formatPdf') },
    { value: 'epub', label: t('editor.export.formatEpub') },
    { value: 'markdown', label: t('editor.export.formatMarkdown') },
  ];

  return (
    <DialogWrapper isOpen={isOpen} onClose={onClose} pt={{ base: '2vh', md: '10vh' }}>
      <DialogHeader
        title={t('editor.export.title')}
        icon={FileDown}
        onClose={onClose}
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
                    onChange={() => setFormat(option.value)}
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
            bg={headerBg}
            borderRadius="md"
            borderLeftWidth="4px"
            borderLeftStyle="solid"
            borderLeftColor={headerText}
            my={4}
          >
            <Flex align="center" gap={2}>
              <Download size={16} color={headerText} />
              <Text fontWeight="bold" fontSize="sm" color={headerText}>
                {t('editor.export.downloadReady')}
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
            {t('editor.export.exportButton')}
          </DialogActionButton>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
});
