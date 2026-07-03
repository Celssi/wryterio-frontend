'use client';

import { DialogActionButton, DialogHeader, DialogWrapper, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import {
  createInitialReviewEdits,
  formatChangeType,
  ImportChange,
  ImportReviewEdits,
  ImportReviewResult,
} from '@/services/importDiffService';
import { Badge, Box, Button, Dialog, Flex, Progress, Text, Textarea } from '@chakra-ui/react';
import { Check, FileDiff, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface ImportReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  changes: ImportChange[];
  importedBook: Book;
  onComplete: (result: ImportReviewResult) => Promise<void>;
}

const EditableComparisonPanel = ({
  label,
  value,
  onChange,
  editable,
  emptyLabel,
  accentColor,
  bg,
  borderColor,
  textColor,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  emptyLabel: string;
  accentColor: string;
  bg: string;
  borderColor: string;
  textColor: string;
  placeholder?: string;
}) => (
  <Box flex="1" minW={0} display="flex" flexDirection="column">
    <Text
      fontSize="xs"
      fontWeight="semibold"
      textTransform="uppercase"
      letterSpacing="wide"
      mb={2}
      color={accentColor}
    >
      {label}
    </Text>
    {editable ? (
      <Textarea
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder || emptyLabel}
        flex="1"
        minH="220px"
        maxH="320px"
        resize="vertical"
        p={3}
        bg={bg}
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius="md"
        fontSize="sm"
        fontFamily="mono"
        color={textColor}
        whiteSpace="pre-wrap"
      />
    ) : (
      <Box
        flex="1"
        minH="220px"
        maxH="320px"
        overflowY="auto"
        p={3}
        bg={bg}
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius="md"
      >
        <Text
          as="pre"
          whiteSpace="pre-wrap"
          wordBreak="break-word"
          fontSize="sm"
          fontFamily="mono"
          color={textColor}
          m={0}
        >
          {value || emptyLabel}
        </Text>
      </Box>
    )}
  </Box>
);

export const ImportReviewModal = ({
  isOpen,
  onClose,
  changes,
  onComplete,
}: ImportReviewModalProps) => {
  const { t } = useLocalization();
  const { colorMode } = useThemeValues();
  const isDark = colorMode === 'dark';

  const headerBg = isDark ? '#2A4365' : '#EBF8FF';
  const headerAccent = isDark ? '#2C5282' : '#BEE3F8';
  const headerText = isDark ? '#90CDF4' : '#3182CE';
  const panelBg = isDark ? 'whiteAlpha.50' : 'gray.50';
  const panelBorder = isDark ? 'whiteAlpha.200' : 'gray.200';
  const panelText = isDark ? 'gray.200' : 'gray.800';
  const removedAccent = isDark ? 'red.300' : 'red.500';
  const addedAccent = isDark ? 'green.300' : 'green.600';

  const [currentIndex, setCurrentIndex] = useState(0);
  const [decisions, setDecisions] = useState<Record<string, 'accept' | 'reject'>>({});
  const [panelEdits, setPanelEdits] = useState<ImportReviewEdits>({});
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      setDecisions({});
      setPanelEdits(createInitialReviewEdits(changes));
      setIsApplying(false);
    }
  }, [isOpen, changes]);

  const currentChange = changes[currentIndex];
  const totalChanges = changes.length;
  const reviewedCount = Object.keys(decisions).length;
  const progressValue = totalChanges > 0 ? (reviewedCount / totalChanges) * 100 : 0;

  const currentPanelEdits = currentChange
    ? (panelEdits[currentChange.id] ?? {
        current: currentChange.oldValue,
        imported: currentChange.newValue,
      })
    : { current: '', imported: '' };

  const updatePanelEdit = useCallback(
    (side: 'current' | 'imported', value: string) => {
      if (!currentChange) return;

      setPanelEdits(previous => ({
        ...previous,
        [currentChange.id]: {
          ...(previous[currentChange.id] ?? {
            current: currentChange.oldValue,
            imported: currentChange.newValue,
          }),
          [side]: value,
        },
      }));
    },
    [currentChange]
  );

  const copyImportedToCurrent = () => {
    if (!currentChange) return;
    updatePanelEdit('current', currentPanelEdits.imported);
  };

  const finishReview = useCallback(
    async (finalDecisions: Record<string, 'accept' | 'reject'>) => {
      setIsApplying(true);
      try {
        await onComplete({ decisions: finalDecisions, edits: panelEdits });
        onClose();
      } finally {
        setIsApplying(false);
      }
    },
    [onComplete, onClose, panelEdits]
  );

  const advanceWithDecision = useCallback(
    (decision: 'accept' | 'reject') => {
      if (!currentChange) return;

      const nextDecisions = { ...decisions, [currentChange.id]: decision };
      setDecisions(nextDecisions);

      if (currentIndex >= totalChanges - 1) {
        void finishReview(nextDecisions);
        return;
      }

      setCurrentIndex(index => index + 1);
    },
    [currentChange, currentIndex, decisions, finishReview, totalChanges]
  );

  const handleAcceptAllRemaining = () => {
    const nextDecisions = { ...decisions };
    for (let i = currentIndex; i < totalChanges; i++) {
      nextDecisions[changes[i].id] = 'accept';
    }
    void finishReview(nextDecisions);
  };

  const handleRejectAllRemaining = () => {
    const nextDecisions = { ...decisions };
    for (let i = currentIndex; i < totalChanges; i++) {
      nextDecisions[changes[i].id] = 'reject';
    }
    void finishReview(nextDecisions);
  };

  if (!currentChange) {
    return null;
  }

  const isRemoval = currentChange.type === 'chapter-remove';
  const isAddition = currentChange.type === 'chapter-add';
  const canEditCurrent = !isAddition;
  const canEditImported = !isRemoval;

  return (
    <DialogWrapper isOpen={isOpen} onClose={onClose} maxW="860px" pt={{ base: '2vh', md: '6vh' }}>
      <DialogHeader
        title={t('editor.import.review.title')}
        icon={FileDiff}
        onClose={onClose}
        bg={headerBg}
        iconBg={headerAccent}
        iconColor={headerText}
        color={headerText}
        borderBottomColor={headerAccent}
      />

      <Box px={6} py={5}>
        <Dialog.Body p={0} mb={5} gap={4} display="flex" flexDirection="column">
          <Flex justify="space-between" align="center" gap={3} flexWrap="wrap">
            <Text fontSize="sm" color={isDark ? 'gray.300' : 'gray.600'}>
              {t('editor.import.review.progress', {
                current: currentIndex + 1,
                total: totalChanges,
              })}
            </Text>
            <Badge colorPalette="blue" variant="subtle">
              {formatChangeType(currentChange.type)}
            </Badge>
          </Flex>

          <Progress.Root value={progressValue} size="sm" colorPalette="blue">
            <Progress.Track borderRadius="full">
              <Progress.Range borderRadius="full" />
            </Progress.Track>
          </Progress.Root>

          <Text fontWeight="semibold" fontSize="md">
            {currentChange.label}
          </Text>

          <Text fontSize="sm" color={isDark ? 'gray.400' : 'gray.600'}>
            {t('editor.import.review.editHint')}
          </Text>

          <Flex direction={{ base: 'column', md: 'row' }} gap={4} align="stretch">
            <Box flex="1" minW={0} display="flex" flexDirection="column">
              {canEditImported && (
                <Button
                  alignSelf="flex-start"
                  size="xs"
                  variant="ghost"
                  mb={2}
                  color={headerText}
                  onClick={copyImportedToCurrent}
                >
                  {t('editor.import.review.copyToCurrent')}
                </Button>
              )}
              <EditableComparisonPanel
                label={t('editor.import.review.current')}
                value={currentPanelEdits.current}
                onChange={value => updatePanelEdit('current', value)}
                editable={canEditCurrent}
                emptyLabel={
                  isAddition
                    ? t('editor.import.review.emptyCurrent')
                    : t('editor.import.review.emptyValue')
                }
                accentColor={isRemoval ? removedAccent : headerText}
                bg={panelBg}
                borderColor={panelBorder}
                textColor={panelText}
                placeholder={t('editor.import.review.currentPlaceholder')}
              />
            </Box>
            <EditableComparisonPanel
              label={t('editor.import.review.imported')}
              value={currentPanelEdits.imported}
              onChange={value => updatePanelEdit('imported', value)}
              editable={canEditImported}
              emptyLabel={
                isRemoval
                  ? t('editor.import.review.emptyImported')
                  : t('editor.import.review.emptyValue')
              }
              accentColor={isAddition ? addedAccent : headerText}
              bg={panelBg}
              borderColor={panelBorder}
              textColor={panelText}
              placeholder={t('editor.import.review.importedPlaceholder')}
            />
          </Flex>
        </Dialog.Body>

        <Dialog.Footer
          gap={3}
          p={0}
          display="flex"
          flexWrap="wrap"
          justifyContent="space-between"
          mt={4}
        >
          <Flex gap={2} flexWrap="wrap">
            <DialogActionButton
              variant="secondary"
              onClick={handleRejectAllRemaining}
              disabled={isApplying}
            >
              {t('editor.import.review.rejectAllRemaining')}
            </DialogActionButton>
            <DialogActionButton
              variant="secondary"
              onClick={handleAcceptAllRemaining}
              disabled={isApplying}
            >
              {t('editor.import.review.acceptAllRemaining')}
            </DialogActionButton>
          </Flex>

          <Flex gap={2}>
            <DialogActionButton
              variant="secondary"
              icon={X}
              onClick={() => advanceWithDecision('reject')}
              disabled={isApplying}
            >
              {t('editor.import.review.keepCurrent')}
            </DialogActionButton>
            <DialogActionButton
              icon={Check}
              onClick={() => advanceWithDecision('accept')}
              loading={isApplying}
              disabled={isApplying}
            >
              {t('editor.import.review.accept')}
            </DialogActionButton>
          </Flex>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
};
