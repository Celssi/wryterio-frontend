'use client';

import { DialogActionButton, DialogHeader, DialogWrapper, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { Book } from '@/models';
import { computeImportDiff, ImportReviewResult } from '@/services/importDiffService';
import { importFromMarkdown, readFileAsText } from '@/services/importService';
import { useBookOperationsStore } from '@/stores';
import { Box, Dialog, Flex, Input, Stack, Text } from '@chakra-ui/react';
import { FileUp, Upload } from 'lucide-react';
import { observer } from 'mobx-react';
import { RefObject, useRef, useState } from 'react';

import { ImportReviewContent } from './ImportReviewContent';
import { IMPORT_REVIEW_MODAL_MAX_W, IMPORT_REVIEW_MODAL_PT } from './importReviewLayout';

type ImportMode = 'new' | 'update';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBook?: Book | null;
}

function reviewSessionKey(changes: { id: string }[]) {
  return changes.map(change => change.id).join('|');
}

async function importMarkdownFile(file: File) {
  const fileContent = await readFileAsText(file);
  return importFromMarkdown(fileContent, file.name);
}

function importChrome(isDark: boolean) {
  if (!isDark) {
    return {
      isDark: false,
      headerBg: 'var(--wr-accent-subtle)',
      headerAccent: 'var(--wr-accent-subtle-hover)',
      headerText: 'var(--wr-accent)',
    };
  }

  return {
    isDark: true,
    headerBg: 'var(--wr-accent-subtle)',
    headerAccent: 'var(--wr-accent-subtle-hover)',
    headerText: 'var(--wr-accent)',
  };
}

function ImportModeFields({
  importMode,
  currentBookTitle,
  onChange,
}: {
  importMode: ImportMode;
  currentBookTitle: string;
  onChange: (mode: ImportMode) => void;
}) {
  const { t } = useLocalization();

  return (
    <Box>
      <Text fontWeight="medium" mb={2}>
        {t('editor.import.modeLabel')}
      </Text>
      <Stack direction="column" gap={2}>
        <Box display="flex" alignItems="center">
          <input
            type="radio"
            name="importMode"
            value="new"
            checked={importMode === 'new'}
            onChange={() => onChange('new')}
            aria-label={t('editor.import.modeNew')}
            style={{ marginRight: '8px' }}
          />
          <Text>{t('editor.import.modeNew')}</Text>
        </Box>
        <Box display="flex" alignItems="center">
          <input
            type="radio"
            name="importMode"
            value="update"
            checked={importMode === 'update'}
            onChange={() => onChange('update')}
            aria-label={t('editor.import.modeUpdate')}
            style={{ marginRight: '8px' }}
          />
          <Text>{t('editor.import.modeUpdate', { title: currentBookTitle })}</Text>
        </Box>
      </Stack>
    </Box>
  );
}

function ImportFileDropzone({
  selectedFile,
  isDark,
  headerText,
  fileInputRef,
  onFileSelect,
  onBrowse,
}: {
  selectedFile: File | null;
  isDark: boolean;
  headerText: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBrowse: () => void;
}) {
  const { t } = useLocalization();

  return (
    <Box>
      <Text fontWeight="medium" mb={2}>
        {t('editor.import.selectFile')}
      </Text>
      <Input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown"
        onChange={onFileSelect}
        display="none"
      />
      <Box
        onClick={onBrowse}
        p={4}
        borderWidth="2px"
        borderStyle="dashed"
        borderColor={'var(--wr-border-strong)'}
        borderRadius="md"
        bg={isDark ? 'whiteAlpha.50' : 'gray.50'}
        cursor="pointer"
        _hover={{
          bg: isDark ? 'whiteAlpha.100' : 'gray.100',
          borderColor: 'var(--wr-accent)',
        }}
        transition="all 0.2s"
      >
        <Flex direction="column" align="center" gap={2}>
          <Upload size={24} color={headerText} />
          <Text fontSize="sm" color={isDark ? 'gray.300' : 'gray.600'}>
            {selectedFile ? selectedFile.name : t('editor.import.browseFile')}
          </Text>
          {selectedFile ? (
            <Text fontSize="xs" color={isDark ? 'gray.400' : 'gray.500'}>
              {(selectedFile.size / 1024).toFixed(2)} KB
            </Text>
          ) : null}
        </Flex>
      </Box>
    </Box>
  );
}

function ImportModalForm({
  selectedFile,
  importMode,
  isImporting,
  canUpdateCurrentBook,
  currentBookTitle,
  isDark,
  headerBg,
  headerAccent,
  headerText,
  fileInputRef,
  onClose,
  onFileSelect,
  onBrowse,
  onImportModeChange,
  onImport,
}: {
  selectedFile: File | null;
  importMode: ImportMode;
  isImporting: boolean;
  canUpdateCurrentBook: boolean;
  currentBookTitle: string;
  isDark: boolean;
  headerBg: string;
  headerAccent: string;
  headerText: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBrowse: () => void;
  onImportModeChange: (mode: ImportMode) => void;
  onImport: () => void;
}) {
  const { t } = useLocalization();
  const tipDescription =
    importMode === 'update'
      ? t('editor.import.tipDescriptionUpdate')
      : t('editor.import.tipDescription');
  const importLabel =
    importMode === 'update'
      ? t('editor.import.review.startButton')
      : t('editor.import.importButton');

  return (
    <>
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
          {canUpdateCurrentBook ? (
            <ImportModeFields
              importMode={importMode}
              currentBookTitle={currentBookTitle}
              onChange={onImportModeChange}
            />
          ) : null}
          <ImportFileDropzone
            selectedFile={selectedFile}
            isDark={isDark}
            headerText={headerText}
            fileInputRef={fileInputRef}
            onFileSelect={onFileSelect}
            onBrowse={onBrowse}
          />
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
              <strong>{t('editor.import.tip')}</strong> {tipDescription}
            </Text>
          </Box>
        </Dialog.Body>
        <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
          <DialogActionButton
            onClick={onImport}
            loading={isImporting}
            disabled={!selectedFile || isImporting}
          >
            {importLabel}
          </DialogActionButton>
        </Dialog.Footer>
      </Box>
    </>
  );
}

export const ImportModal = observer(({ isOpen, onClose, currentBook }: ImportModalProps) => {
  const bookOperationsStore = useBookOperationsStore();
  const { t } = useLocalization();
  const { colorMode } = useThemeValues();
  const chrome = importChrome(colorMode === 'dark');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importMode, setImportMode] = useState<ImportMode>('new');
  const [isImporting, setIsImporting] = useState(false);
  const [reviewChanges, setReviewChanges] = useState<ReturnType<typeof computeImportDiff> | null>(
    null
  );
  const [importedBookForReview, setImportedBookForReview] = useState<Book | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const resetState = () => {
    setSelectedFile(null);
    setImportMode('new');
    setReviewChanges(null);
    setImportedBookForReview(null);
    setIsReviewOpen(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleBackToImport = () => {
    setIsReviewOpen(false);
    setReviewChanges(null);
    setImportedBookForReview(null);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.md') && !file.name.endsWith('.markdown')) {
      toast.error(
        t('editor.import.errors.invalidFileType'),
        t('editor.import.errors.invalidFileTypeMessage')
      );
      return;
    }
    setSelectedFile(file);
  };

  const handleImportNewBook = async (book: Book) => {
    await bookOperationsStore.importBook(book);
    toast.success(
      t('editor.import.success.title'),
      t('editor.import.success.message', { title: book.title })
    );
    handleClose();
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsImporting(true);
    try {
      const importedBook = await importMarkdownFile(selectedFile);

      if (importMode !== 'update') {
        await handleImportNewBook(importedBook);
        return;
      }

      if (!currentBook) {
        toast.error(
          t('editor.import.errors.noCurrentBook'),
          t('editor.import.errors.noCurrentBookMessage')
        );
        return;
      }

      const changes = computeImportDiff(currentBook, importedBook);
      if (changes.length === 0) {
        toast.success(
          t('editor.import.review.noChangesTitle'),
          t('editor.import.review.noChangesMessage')
        );
        handleClose();
        return;
      }

      setReviewChanges(changes);
      setImportedBookForReview(importedBook);
      setIsReviewOpen(true);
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

  const handleReviewComplete = async (result: ImportReviewResult) => {
    if (!importedBookForReview || !reviewChanges) return;

    const acceptedCount = reviewChanges.filter(
      change => result.decisions[change.id] === 'accept'
    ).length;

    await bookOperationsStore.applyImportChanges(
      reviewChanges,
      result.decisions,
      importedBookForReview,
      result.edits
    );

    toast.success(
      t('editor.import.review.successTitle'),
      t('editor.import.review.successMessage', { count: acceptedCount })
    );

    handleClose();
  };

  const showReview = Boolean(isReviewOpen && reviewChanges && importedBookForReview);

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={handleClose}
      maxW={showReview ? IMPORT_REVIEW_MODAL_MAX_W : '420px'}
      pt={showReview ? IMPORT_REVIEW_MODAL_PT : { base: '2vh', md: '10vh' }}
    >
      {showReview && reviewChanges && importedBookForReview ? (
        <ImportReviewContent
          key={reviewSessionKey(reviewChanges)}
          changes={reviewChanges}
          onComplete={handleReviewComplete}
          onClose={handleBackToImport}
        />
      ) : (
        <ImportModalForm
          selectedFile={selectedFile}
          importMode={importMode}
          isImporting={isImporting}
          canUpdateCurrentBook={Boolean(currentBook)}
          currentBookTitle={currentBook?.title ?? ''}
          isDark={chrome.isDark}
          headerBg={chrome.headerBg}
          headerAccent={chrome.headerAccent}
          headerText={chrome.headerText}
          fileInputRef={fileInputRef}
          onClose={handleClose}
          onFileSelect={handleFileSelect}
          onBrowse={() => fileInputRef.current?.click()}
          onImportModeChange={setImportMode}
          onImport={() => void handleImport()}
        />
      )}
    </DialogWrapper>
  );
});
