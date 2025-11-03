'use client';

import { DialogActionButton, useColorMode, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { importService } from '@/services';
import { useBookOperationsStore } from '@/stores';
import { Box, Dialog, Flex, Input, Portal, Text } from '@chakra-ui/react';
import { FileUp, Upload, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { useRef, useState } from 'react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImportModal = observer(({ isOpen, onClose }: ImportModalProps) => {
  const bookOperationsStore = useBookOperationsStore();
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Local state for the form
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check if file is markdown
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
      // Read file content
      const fileContent = await importService.readFileAsText(selectedFile);

      // Import the book
      const book = await importService.importFromMarkdown(fileContent, selectedFile.name);

      // Add the book to the store
      await bookOperationsStore.importBook(book);

      toast.success(
        t('editor.import.success.title'),
        t('editor.import.success.message', { title: book.title })
      );

      // Reset and close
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
                    <FileUp size={18} color={isDark ? '#90CDF4' : '#3182CE'} />
                  </Box>
                  <Dialog.Title
                    fontWeight="bold"
                    fontSize="xl"
                    color={isDark ? '#90CDF4' : '#3182CE'}
                  >
                    {t('editor.import.title')}
                  </Dialog.Title>
                </Flex>
              </Box>

              <Box px={6} py={5}>
                <Dialog.Body p={0} mb={5} gap={4} display="flex" flexDirection="column">
                  <Text fontWeight="medium" fontSize="md" mb={4}>
                    {t('editor.import.description')}
                  </Text>

                  <Box>
                    <Text fontWeight="medium" mb={2}>
                      {t('editor.import.selectFile')}
                    </Text>

                    {/* Hidden file input */}
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept=".md,.markdown"
                      onChange={handleFileSelect}
                      display="none"
                    />

                    {/* Custom file picker button */}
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
                        <Upload size={24} color={isDark ? '#90CDF4' : '#3182CE'} />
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
                    bg={isDark ? '#2A4365' : '#EBF8FF'}
                    borderRadius="md"
                    borderLeftWidth="4px"
                    borderLeftStyle="solid"
                    borderLeftColor={isDark ? '#90CDF4' : '#3182CE'}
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
            </Dialog.Content>
          </Box>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
});
