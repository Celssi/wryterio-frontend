'use client';

import { DialogActionButton, DialogHeader, DialogWrapper, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { formatChangeType, ImportChange } from '@/services/importDiffService';
import { Badge, Box, Dialog, Flex, Progress, Text } from '@chakra-ui/react';
import { Check, FileDiff, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface ImportReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  changes: ImportChange[];
  importedBook: Book;
  onComplete: (decisions: Record<string, 'accept' | 'reject'>) => Promise<void>;
}

const ComparisonPanel = ({
  label,
  value,
  emptyLabel,
  accentColor,
  bg,
  borderColor,
  textColor,
}: {
  label: string;
  value: string;
  emptyLabel: string;
  accentColor: string;
  bg: string;
  borderColor: string;
  textColor: string;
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
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      setDecisions({});
      setIsApplying(false);
    }
  }, [isOpen, changes]);

  const currentChange = changes[currentIndex];
  const totalChanges = changes.length;
  const reviewedCount = Object.keys(decisions).length;
  const progressValue = totalChanges > 0 ? (reviewedCount / totalChanges) * 100 : 0;

  const finishReview = useCallback(
    async (finalDecisions: Record<string, 'accept' | 'reject'>) => {
      setIsApplying(true);
      try {
        await onComplete(finalDecisions);
        onClose();
      } finally {
        setIsApplying(false);
      }
    },
    [onComplete, onClose]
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

          <Flex direction={{ base: 'column', md: 'row' }} gap={4} align="stretch">
            <ComparisonPanel
              label={t('editor.import.review.current')}
              value={currentChange.oldValue}
              emptyLabel={
                isAddition
                  ? t('editor.import.review.emptyCurrent')
                  : t('editor.import.review.emptyValue')
              }
              accentColor={isRemoval ? removedAccent : headerText}
              bg={panelBg}
              borderColor={panelBorder}
              textColor={panelText}
            />
            <ComparisonPanel
              label={t('editor.import.review.imported')}
              value={currentChange.newValue}
              emptyLabel={
                isRemoval
                  ? t('editor.import.review.emptyImported')
                  : t('editor.import.review.emptyValue')
              }
              accentColor={isAddition ? addedAccent : headerText}
              bg={panelBg}
              borderColor={panelBorder}
              textColor={panelText}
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
              {t('editor.import.review.reject')}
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
