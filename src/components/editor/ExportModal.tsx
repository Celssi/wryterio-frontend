'use client';

import { DialogActionButton, useColorMode, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { exportService } from '@/services';
import { useBookStateStore } from '@/stores';
import { Box, Dialog, Flex, Portal, Stack, Text } from '@chakra-ui/react';
import { Download, FileDown, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { useState } from 'react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal = observer(({ isOpen, onClose }: ExportModalProps) => {
  const bookStateStore = useBookStateStore();
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Local state for the form
  const [format, setFormat] = useState<string>('docx');
  const [isExporting, setIsExporting] = useState(false);
  const toast = useToast();

  const handleExport = async () => {
    if (!bookStateStore.currentBook) return;

    setIsExporting(true);
    try {
      // Export based on selected format
      if (format === 'docx') {
        await exportService.exportToDocx(bookStateStore.currentBook);
      } else if (format === 'markdown') {
        await exportService.exportToMarkdown(bookStateStore.currentBook);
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

  return (
    <Dialog.Root open={isOpen} onOpenChange={e => e?.open === false && onClose()}>
      <Portal>
        <Dialog.Backdrop
          bg="blackAlpha.600"
          backdropFilter="blur(4px)"
          transition="all 0.2s ease-in-out"
        />
        <Dialog.Positioner>
          <Box pt={{ base: '2vh', md: '10vh' }}>
            <Dialog.Content
              bg={colors.contentBgColor}
              borderColor={colors.borderColor}
              borderWidth="1px"
              borderRadius="lg"
              boxShadow={elementStyles.boxShadowXl}
              p={0}
              maxW="420px"
              overflow="hidden"
              animation="dialogIn 0.2s ease-out"
              style={{
                animationName: 'dialogIn',
                animationDuration: '0.2s',
                animationTimingFunction: 'ease-out',
              }}
              position="relative"
            >
              <Dialog.CloseTrigger
                position="absolute"
                top="12px"
                right="12px"
                zIndex="1"
                p="2"
                borderRadius="full"
                _hover={{ bg: isDark ? 'whiteAlpha.200' : 'blackAlpha.50' }}
              >
                <X size={18} color={isDark ? 'white' : '#718096'} />
              </Dialog.CloseTrigger>

              <Box
                bg={isDark ? '#2A4365' : '#EBF8FF'}
                p={4}
                borderBottomWidth="1px"
                borderBottomColor={isDark ? '#2C5282' : '#BEE3F8'}
              >
                <Flex align="center" gap={3}>
                  <Box
                    bg={isDark ? '#2C5282' : '#BEE3F8'}
                    p={2}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <FileDown size={18} color={isDark ? '#90CDF4' : '#3182CE'} />
                  </Box>
                  <Dialog.Title
                    fontWeight="bold"
                    fontSize="xl"
                    color={isDark ? '#90CDF4' : '#3182CE'}
                  >
                    {t('editor.export.title')}
                  </Dialog.Title>
                </Flex>
              </Box>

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
                      <Box display="flex" alignItems="center">
                        <input
                          type="radio"
                          name="format"
                          value="docx"
                          checked={format === 'docx'}
                          onChange={() => setFormat('docx')}
                          style={{ marginRight: '8px' }}
                        />
                        <Text>{t('editor.export.formatDocx')}</Text>
                      </Box>
                      <Box display="flex" alignItems="center">
                        <input
                          type="radio"
                          name="format"
                          value="markdown"
                          checked={format === 'markdown'}
                          onChange={() => setFormat('markdown')}
                          style={{ marginRight: '8px' }}
                        />
                        <Text>{t('editor.export.formatMarkdown')}</Text>
                      </Box>
                    </Stack>
                  </Box>

                  <Box
                    p={3}
                    bg={isDark ? '#2A4365' : '#EBF8FF'}
                    borderRadius="md"
                    borderLeftWidth="4px"
                    borderLeftStyle="solid"
                    borderLeftColor={isDark ? '#90CDF4' : '#3182CE'}
                    my={4}
                  >
                    <Flex align="center" gap={2}>
                      <Download size={16} color={isDark ? '#90CDF4' : '#3182CE'} />
                      <Text fontWeight="bold" fontSize="sm" color={isDark ? '#90CDF4' : '#3182CE'}>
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
            </Dialog.Content>
          </Box>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
});
