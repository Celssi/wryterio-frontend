'use client';

import { DialogActionButton, DialogHeader, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import {
  createInitialReviewEdits,
  ImportChange,
  ImportChangeType,
  ImportReviewEdits,
  ImportReviewResult,
} from '@/services/importDiffService';
import { diffTextSideBySide } from '@/utils/textDiff';
import { Badge, Box, Button, Dialog, Flex, Progress, Text, Textarea } from '@chakra-ui/react';
import { Check, FileDiff, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ImportDiffHighlight } from './ImportDiffHighlight';

interface ImportReviewContentProps {
  changes: ImportChange[];
  onComplete: (result: ImportReviewResult) => Promise<void>;
  onClose: () => void;
}

const PANEL_HEADER_HEIGHT = '28px';
const PREVIEW_PANEL_HEIGHT = 'min(320px, 32vh)';
const EDIT_PANEL_HEIGHT = 'min(240px, 24vh)';

function syncScrollPosition(source: HTMLElement, target: HTMLElement) {
  const sourceScrollable = source.scrollHeight - source.clientHeight;
  const targetScrollable = target.scrollHeight - target.clientHeight;

  if (sourceScrollable <= 0) {
    target.scrollTop = 0;
    return;
  }

  const ratio = source.scrollTop / sourceScrollable;
  target.scrollTop = ratio * Math.max(targetScrollable, 0);
}

function getChangeI18nKey(type: ImportChangeType): string {
  switch (type) {
    case 'book-title':
      return 'bookTitle';
    case 'book-author':
      return 'bookAuthor';
    case 'book-description':
      return 'bookDescription';
    case 'chapter-title':
      return 'chapterTitle';
    case 'chapter-content':
      return 'chapterContent';
    case 'chapter-add':
      return 'chapterAdd';
    case 'chapter-remove':
      return 'chapterRemove';
  }
}

function fillRemainingDecisions(
  decisions: Record<string, 'accept' | 'reject'>,
  changes: ImportChange[],
  fromIndex: number,
  decision: 'accept' | 'reject'
) {
  const nextDecisions = { ...decisions };
  for (let i = fromIndex; i < changes.length; i++) {
    nextDecisions[changes[i].id] = decision;
  }
  return nextDecisions;
}

function ComparisonColumn({
  label,
  accentColor,
  diffParts,
  diffSide,
  diffEmptyLabel,
  value,
  onChange,
  editable,
  emptyLabel,
  editLabel,
  panelBg,
  panelBorder,
  panelText,
  placeholder,
  isDark,
  resetKey,
}: {
  label: string;
  accentColor: string;
  diffParts: ReturnType<typeof diffTextSideBySide>['oldParts'];
  diffSide: 'old' | 'new';
  diffEmptyLabel: string;
  value: string;
  onChange: (value: string) => void;
  editable: boolean;
  emptyLabel: string;
  editLabel: string;
  panelBg: string;
  panelBorder: string;
  panelText: string;
  placeholder?: string;
  isDark: boolean;
  resetKey: string;
}) {
  const previewRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollLockRef = useRef(false);

  useEffect(() => {
    previewRef.current?.scrollTo({ top: 0 });
    textareaRef.current?.scrollTo({ top: 0 });
    // resetKey changes when a new import review opens.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- reset trigger
  }, [resetKey]);

  const runSyncedScroll = useCallback((fn: () => void) => {
    if (scrollLockRef.current) return;
    scrollLockRef.current = true;
    fn();
    requestAnimationFrame(() => {
      scrollLockRef.current = false;
    });
  }, []);

  const handlePreviewScroll = useCallback(() => {
    const preview = previewRef.current;
    const textarea = textareaRef.current;
    if (!preview || !textarea || !editable) return;
    runSyncedScroll(() => syncScrollPosition(preview, textarea));
  }, [editable, runSyncedScroll]);

  const handleTextareaScroll = useCallback(() => {
    const preview = previewRef.current;
    const textarea = textareaRef.current;
    if (!preview || !textarea) return;
    runSyncedScroll(() => syncScrollPosition(textarea, preview));
  }, [runSyncedScroll]);

  return (
    <Box flex="1" minW={0} display="flex" flexDirection="column">
      <Flex h={PANEL_HEADER_HEIGHT} align="center" mb={2}>
        <Text
          fontSize="xs"
          fontWeight="semibold"
          textTransform="uppercase"
          letterSpacing="wide"
          color={accentColor}
        >
          {label}
        </Text>
      </Flex>
      <ImportDiffHighlight
        ref={previewRef}
        parts={diffParts}
        side={diffSide}
        emptyLabel={diffEmptyLabel}
        minH={PREVIEW_PANEL_HEIGHT}
        maxH={PREVIEW_PANEL_HEIGHT}
        onScroll={editable ? handlePreviewScroll : undefined}
      />
      {editable ? (
        <Box mt={3}>
          <Text fontSize="xs" fontWeight="medium" mb={1} color={isDark ? 'gray.400' : 'gray.600'}>
            {editLabel}
          </Text>
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={event => onChange(event.target.value)}
            onScroll={handleTextareaScroll}
            placeholder={placeholder || emptyLabel}
            minH={EDIT_PANEL_HEIGHT}
            maxH={EDIT_PANEL_HEIGHT}
            resize="none"
            overflowY="auto"
            p={3}
            bg={panelBg}
            borderWidth="1px"
            borderColor={panelBorder}
            borderRadius="md"
            fontSize="sm"
            fontFamily="mono"
            color={panelText}
            whiteSpace="pre-wrap"
          />
        </Box>
      ) : (
        <Box mt={3} minH={`calc(${EDIT_PANEL_HEIGHT} + 24px)`} aria-hidden />
      )}
    </Box>
  );
}

function ImportReviewProgress({
  currentIndex,
  totalChanges,
  progressValue,
  changeType,
  isDark,
}: {
  currentIndex: number;
  totalChanges: number;
  progressValue: number;
  changeType: ImportChangeType;
  isDark: boolean;
}) {
  const { t } = useLocalization();

  return (
    <>
      <Flex justify="space-between" align="center" gap={3} flexWrap="wrap">
        <Text fontSize="sm" color={isDark ? 'gray.300' : 'gray.600'}>
          {t('editor.import.review.progress', {
            current: currentIndex + 1,
            total: totalChanges,
          })}
        </Text>
        <Badge colorPalette="petrol" variant="subtle">
          {t(`editor.import.review.changeTypes.${getChangeI18nKey(changeType)}`)}
        </Badge>
      </Flex>
      <Progress.Root value={progressValue} size="sm" colorPalette="petrol">
        <Progress.Track borderRadius="full">
          <Progress.Range borderRadius="full" />
        </Progress.Track>
      </Progress.Root>
    </>
  );
}

function ImportReviewLegend({ isDark }: { isDark: boolean }) {
  const { t } = useLocalization();

  return (
    <Flex gap={3} flexWrap="wrap" fontSize="xs" color={isDark ? 'gray.400' : 'gray.600'}>
      <Flex align="center" gap={1.5}>
        <Box w="3" h="3" borderRadius="sm" bg={'var(--wr-danger-subtle)'} />
        {t('editor.import.review.legendRemoved')}
      </Flex>
      <Flex align="center" gap={1.5}>
        <Box w="3" h="3" borderRadius="sm" bg={'var(--wr-success-subtle)'} />
        {t('editor.import.review.legendAdded')}
      </Flex>
    </Flex>
  );
}

function ImportReviewPanels({
  currentChange,
  currentPanelEdits,
  diffParts,
  isDark,
  headerText,
  removedAccent,
  addedAccent,
  panelBg,
  panelBorder,
  panelText,
  onUpdateCurrent,
  onUpdateImported,
  onCopyImportedToCurrent,
}: {
  currentChange: ImportChange;
  currentPanelEdits: { current: string; imported: string };
  diffParts: ReturnType<typeof diffTextSideBySide>;
  isDark: boolean;
  headerText: string;
  removedAccent: string;
  addedAccent: string;
  panelBg: string;
  panelBorder: string;
  panelText: string;
  onUpdateCurrent: (value: string) => void;
  onUpdateImported: (value: string) => void;
  onCopyImportedToCurrent: () => void;
}) {
  const { t } = useLocalization();
  const isRemoval = currentChange.type === 'chapter-remove';
  const isAddition = currentChange.type === 'chapter-add';
  const canEditCurrent = !isAddition;
  const canEditImported = !isRemoval;

  return (
    <>
      {canEditImported ? (
        <Flex minH={PANEL_HEADER_HEIGHT} align="center" mb={2}>
          <Button size="xs" variant="ghost" color={headerText} onClick={onCopyImportedToCurrent}>
            {t('editor.import.review.copyToCurrent')}
          </Button>
        </Flex>
      ) : (
        <Box minH={PANEL_HEADER_HEIGHT} mb={2} aria-hidden />
      )}
      <Flex direction={{ base: 'column', md: 'row' }} gap={4} align="stretch">
        <ComparisonColumn
          label={t('editor.import.review.current')}
          accentColor={isRemoval ? removedAccent : headerText}
          diffParts={diffParts.oldParts}
          diffSide="old"
          diffEmptyLabel={
            isAddition
              ? t('editor.import.review.emptyCurrent')
              : t('editor.import.review.emptyValue')
          }
          value={currentPanelEdits.current}
          onChange={onUpdateCurrent}
          editable={canEditCurrent}
          emptyLabel={
            isAddition
              ? t('editor.import.review.emptyCurrent')
              : t('editor.import.review.emptyValue')
          }
          editLabel={t('editor.import.review.editCurrent')}
          panelBg={panelBg}
          panelBorder={panelBorder}
          panelText={panelText}
          placeholder={t('editor.import.review.currentPlaceholder')}
          isDark={isDark}
          resetKey={currentChange.id}
        />
        <ComparisonColumn
          label={t('editor.import.review.imported')}
          accentColor={isAddition ? addedAccent : headerText}
          diffParts={diffParts.newParts}
          diffSide="new"
          diffEmptyLabel={
            isRemoval
              ? t('editor.import.review.emptyImported')
              : t('editor.import.review.emptyValue')
          }
          value={currentPanelEdits.imported}
          onChange={onUpdateImported}
          editable={canEditImported}
          emptyLabel={
            isRemoval
              ? t('editor.import.review.emptyImported')
              : t('editor.import.review.emptyValue')
          }
          editLabel={t('editor.import.review.editImported')}
          panelBg={panelBg}
          panelBorder={panelBorder}
          panelText={panelText}
          placeholder={t('editor.import.review.importedPlaceholder')}
          isDark={isDark}
          resetKey={currentChange.id}
        />
      </Flex>
    </>
  );
}

function ImportReviewFooter({
  isApplying,
  onRejectAllRemaining,
  onAcceptAllRemaining,
  onReject,
  onAccept,
}: {
  isApplying: boolean;
  onRejectAllRemaining: () => void;
  onAcceptAllRemaining: () => void;
  onReject: () => void;
  onAccept: () => void;
}) {
  const { t } = useLocalization();

  return (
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
          onClick={onRejectAllRemaining}
          disabled={isApplying}
        >
          {t('editor.import.review.rejectAllRemaining')}
        </DialogActionButton>
        <DialogActionButton
          variant="secondary"
          onClick={onAcceptAllRemaining}
          disabled={isApplying}
        >
          {t('editor.import.review.acceptAllRemaining')}
        </DialogActionButton>
      </Flex>
      <Flex gap={2}>
        <DialogActionButton variant="secondary" icon={X} onClick={onReject} disabled={isApplying}>
          {t('editor.import.review.keepCurrent')}
        </DialogActionButton>
        <DialogActionButton
          icon={Check}
          onClick={onAccept}
          loading={isApplying}
          disabled={isApplying}
        >
          {t('editor.import.review.accept')}
        </DialogActionButton>
      </Flex>
    </Dialog.Footer>
  );
}

function useImportReviewState(
  changes: ImportChange[],
  onComplete: (result: ImportReviewResult) => Promise<void>,
  onClose: () => void
) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [decisions, setDecisions] = useState<Record<string, 'accept' | 'reject'>>({});
  const [panelEdits, setPanelEdits] = useState<ImportReviewEdits>(() =>
    createInitialReviewEdits(changes)
  );
  const [isApplying, setIsApplying] = useState(false);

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

  return {
    currentIndex,
    currentChange,
    totalChanges,
    progressValue,
    currentPanelEdits,
    isApplying,
    updatePanelEdit,
    finishReview,
    advanceWithDecision,
    acceptAllRemaining: () =>
      void finishReview(fillRemainingDecisions(decisions, changes, currentIndex, 'accept')),
    rejectAllRemaining: () =>
      void finishReview(fillRemainingDecisions(decisions, changes, currentIndex, 'reject')),
  };
}

export function ImportReviewContent({ changes, onComplete, onClose }: ImportReviewContentProps) {
  const { t } = useLocalization();
  const { colorMode } = useThemeValues();
  const isDark = colorMode === 'dark';
  const headerBg = 'var(--wr-accent-subtle)';
  const headerAccent = 'var(--wr-accent-subtle-hover)';
  const headerText = 'var(--wr-accent)';
  const review = useImportReviewState(changes, onComplete, onClose);
  const { currentChange, currentPanelEdits } = review;
  const currentValue = currentPanelEdits.current;
  const importedValue = currentPanelEdits.imported;
  const diffParts = useMemo(
    () => diffTextSideBySide(currentValue, importedValue),
    [currentValue, importedValue]
  );

  if (!currentChange) {
    return null;
  }

  const changeLabelParams = currentChange.contextTitle
    ? { title: currentChange.contextTitle }
    : undefined;

  return (
    <>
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
          <ImportReviewProgress
            currentIndex={review.currentIndex}
            totalChanges={review.totalChanges}
            progressValue={review.progressValue}
            changeType={currentChange.type}
            isDark={isDark}
          />
          <Text fontWeight="semibold" fontSize="md">
            {t(
              `editor.import.review.changeLabels.${getChangeI18nKey(currentChange.type)}`,
              changeLabelParams
            )}
          </Text>
          <ImportReviewLegend isDark={isDark} />
          <Text fontSize="sm" color={isDark ? 'gray.400' : 'gray.600'}>
            {t('editor.import.review.editHint')}
          </Text>
          <ImportReviewPanels
            currentChange={currentChange}
            currentPanelEdits={currentPanelEdits}
            diffParts={diffParts}
            isDark={isDark}
            headerText={headerText}
            removedAccent={isDark ? 'red.300' : 'red.500'}
            addedAccent={isDark ? 'green.300' : 'green.600'}
            panelBg={isDark ? 'whiteAlpha.50' : 'gray.50'}
            panelBorder={isDark ? 'whiteAlpha.200' : 'gray.200'}
            panelText={isDark ? 'gray.200' : 'gray.800'}
            onUpdateCurrent={value => review.updatePanelEdit('current', value)}
            onUpdateImported={value => review.updatePanelEdit('imported', value)}
            onCopyImportedToCurrent={() =>
              review.updatePanelEdit('current', currentPanelEdits.imported)
            }
          />
        </Dialog.Body>
        <ImportReviewFooter
          isApplying={review.isApplying}
          onRejectAllRemaining={review.rejectAllRemaining}
          onAcceptAllRemaining={review.acceptAllRemaining}
          onReject={() => review.advanceWithDecision('reject')}
          onAccept={() => review.advanceWithDecision('accept')}
        />
      </Box>
    </>
  );
}
