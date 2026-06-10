'use client';

import { DialogActionButton, DialogHeader, DialogWrapper, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { importFromMarkdown, readFileAsText } from '@/services/importService';
import { useBookOperationsStore } from '@/stores';
import { Box, Dialog, Flex, Input, Text } from '@chakra-ui/react';
import { FileUp, Upload } from 'lucide-react';
import { observer } from 'mobx-react';
import { useRef, useState } from 'react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImportModal = observer(({ isOpen, onClose }: ImportModalProps) => {
  const bookOperationsStore = useBookOperationsStore();
  const { t } = useLocalization();
  const { colorMode } = useThemeValues();
  const isDark = colorMode === 'dark';

  const headerBg = isDark ? '#2A4365' : '#EBF8FF';
  const headerAccent = isDark ? '#2C5282' : '#BEE3F8';
  const headerText = isDark ? '#90CDF4' : '#3182CE';

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.md') && !file.name.endsWith('.markdown')) {
        toast.error(
          t('editor.import.errors.invalidFileType'),
          t('editor.import.errors.invalidFileTypeMessage')
        );
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsImporting(true);
    try {
      const fileContent = await readFileAsText(selectedFile);
      const book = await importFromMarkdown(fileContent, selectedFile.name);
      await bookOperationsStore.importBook(book);

      toast.success(
        t('editor.import.success.title'),
        t('editor.import.success.message', { title: book.title })
      );

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onClose();
    } catch (error) {
      console.error('Import error:', error);
      toast.error(
        t('editor.import.errors.importFailed'),
        t('editor.import.errors.importFailedMessage')
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <DialogWrapper isOpen={isOpen} onClose={onClose} pt={{ base: '2vh', md: '10vh' }}>
      <DialogHeader
        title={t('editor.import.title')}
        icon={FileUp}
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
            {t('editor.import.description')}
          </Text>

          <Box>
            <Text fontWeight="medium" mb={2}>
              {t('editor.import.selectFile')}
            </Text>

            <Input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown"
              onChange={handleFileSelect}
              display="none"
            />

            <Box
              onClick={handleBrowseClick}
              p={4}
              borderWidth="2px"
              borderStyle="dashed"
              borderColor={isDark ? '#4A5568' : '#CBD5E0'}
              borderRadius="md"
              bg={isDark ? 'whiteAlpha.50' : 'gray.50'}
              cursor="pointer"
              _hover={{
                bg: isDark ? 'whiteAlpha.100' : 'gray.100',
                borderColor: isDark ? '#718096' : '#A0AEC0',
              }}
              transition="all 0.2s"
            >
              <Flex direction="column" align="center" gap={2}>
                <Upload size={24} color={headerText} />
                <Text fontSize="sm" color={isDark ? 'gray.300' : 'gray.600'}>
                  {selectedFile ? selectedFile.name : t('editor.import.browseFile')}
                </Text>
                {selectedFile && (
                  <Text fontSize="xs" color={isDark ? 'gray.400' : 'gray.500'}>
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </Text>
                )}
              </Flex>
            </Box>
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
            <Text fontSize="sm" color={isDark ? 'gray.300' : 'gray.700'}>
              <strong>{t('editor.import.tip')}</strong> {t('editor.import.tipDescription')}
            </Text>
          </Box>
        </Dialog.Body>

        <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
          <DialogActionButton
            onClick={handleImport}
            loading={isImporting}
            disabled={!selectedFile || isImporting}
          >
            {t('editor.import.importButton')}
          </DialogActionButton>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
});
