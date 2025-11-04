'use client';

import { Button, Textarea, useThemeValues } from '@/components/ui';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { useLocalization } from '@/hooks';
import type { PlotTimelinePoint } from '@/models/content';
import { useBookMetadataStore, useBookStateStore } from '@/stores';
import { Badge, Box, Field, Flex, IconButton, Text, VStack } from '@chakra-ui/react';
import { Edit2, Sparkles, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { RefObject, useEffect, useRef, useState } from 'react';

const WORDS_PER_PAGE = 250; // Standard estimate

const getActLabel = (act: number) => {
  switch (act) {
    case 1:
      return 'Act 1';
    case 2:
      return 'Act 2A';
    case 3:
      return 'Act 2B';
    case 4:
      return 'Act 3';
    default:
      return 'Act 1';
  }
};

const getActColor = (act: number) => {
  switch (act) {
    case 1:
      return 'blue';
    case 2:
      return 'green';
    case 3:
      return 'orange';
    case 4:
      return 'purple';
    default:
      return 'gray';
  }
};

export const BookMetadataPlotTimelineTab = observer(() => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { currentBook } = useBookStateStore();
  const { generatePlotTimeline, updatePlotTimelinePoint, deletePlotTimelinePoint } =
    useBookMetadataStore();

  const [selectedPoint, setSelectedPoint] = useState<PlotTimelinePoint | null>(null);
  const [pointToDelete, setPointToDelete] = useState<PlotTimelinePoint | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  if (!currentBook) return null;

  const plotTimeline = currentBook.plotTimeline || [];
  const targetWordCount = currentBook.targetWordCount ? parseInt(currentBook.targetWordCount) : null;
  const hasTimeline = plotTimeline.length > 0;

  // Calculate word count and page count for a percentage
  const getWordCount = (percentage: number) => {
    if (!targetWordCount) return null;
    return Math.round((targetWordCount * percentage) / 100);
  };

  const getPageCount = (wordCount: number | null) => {
    if (!wordCount) return null;
    return Math.round(wordCount / WORDS_PER_PAGE);
  };

  // Group timeline points by act
  const pointsByAct = plotTimeline.reduce(
    (acc, point) => {
      if (!acc[point.act]) {
        acc[point.act] = [];
      }
      acc[point.act].push(point);
      return acc;
    },
    {} as Record<number, PlotTimelinePoint[]>
  );

  // Sort acts
  const sortedActs = Object.keys(pointsByAct)
    .map(Number)
    .sort((a, b) => a - b);

  // Set edit notes when a point is selected
  useEffect(() => {
    if (selectedPoint) {
      setEditNotes(selectedPoint.notes || '');
    }
  }, [selectedPoint]);

  const handleUpdatePoint = () => {
    if (selectedPoint) {
      updatePlotTimelinePoint(selectedPoint.id, {
        ...selectedPoint,
        notes: editNotes,
      });
      setSelectedPoint(null);
    }
  };

  const formatRange = (point: PlotTimelinePoint) => {
    const isRange = point.percentageStart !== point.percentageEnd;
    const percentageDisplay = isRange
      ? `${point.percentageStart}%-${point.percentageEnd}%`
      : `${point.percentageStart}%`;

    if (targetWordCount) {
      const wordStart = getWordCount(point.percentageStart);
      const wordEnd = getWordCount(point.percentageEnd);
      const pageStart = getPageCount(wordStart);
      const pageEnd = getPageCount(wordEnd);

      if (isRange) {
        return `${percentageDisplay} (${wordStart?.toLocaleString()} - ${wordEnd?.toLocaleString()} words, pages ${pageStart} - ${pageEnd})`;
      }
      return `${percentageDisplay} (${wordStart?.toLocaleString()} words, page ${pageStart})`;
    }

    return percentageDisplay;
  };

  return (
    <VStack gap={4} p={4} alignItems="start" w="full">
      {/* Generate Template Button */}
      {!hasTimeline && (
        <Box w="full" maxW="800px" borderBottom={`1px solid ${colors.borderColor}`} pb={8}>
          <Text mb={4} color={colors.textColor}>
            {t('editor.plotTimeline.description')}
          </Text>
          <Button onClick={() => generatePlotTimeline()} boxShadow={elementStyles.boxShadowLg}>
            <Flex align="center" gap={2}>
              <Sparkles size={16} />
              <Text>{t('editor.plotTimeline.generateTemplate')}</Text>
            </Flex>
          </Button>
        </Box>
      )}

      {/* Timeline Display */}
      {hasTimeline && (
        <Box w="full" maxW="900px">
          {!targetWordCount && (
            <Box
              mb={4}
              p={3}
              bg={colors.contentBgColor}
              borderRadius="md"
              border="1px solid"
              borderColor={colors.borderColor}
            >
              <Text fontSize="sm" color={colors.mutedTextColor}>
                {t('editor.plotTimeline.noTargetWordCount')}
              </Text>
            </Box>
          )}

          <VStack gap={6} alignItems="start" w="full">
            {sortedActs.map(act => (
              <Box key={act} w="full">
                {/* Act Header */}
                <Flex
                  align="center"
                  gap={3}
                  mb={4}
                  pb={2}
                  borderBottom={`2px solid ${colors.borderColor}`}
                >
                  <Badge colorPalette={getActColor(act)} size="lg" px={3} py={1}>
                    {getActLabel(act)}
                  </Badge>
                  <Box h="2px" flex="1" bg={colors.borderColor} />
                </Flex>

                {/* Points in Act */}
                <VStack gap={3} alignItems="start" w="full" pl={4}>
                  {pointsByAct[act].map(point => (
                    <Box
                      key={point.id}
                      w="full"
                      p={4}
                      border="1px solid"
                      borderColor={colors.borderColor}
                      borderRadius="md"
                      bg={colors.textareaHoverBg}
                      boxShadow={elementStyles.boxShadowSm}
                      _hover={{
                        borderColor: colors.accentColor,
                        boxShadow: elementStyles.boxShadowMd,
                      }}
                      transition="all 0.2s"
                      position="relative"
                      pl={6}
                      _before={{
                        content: '""',
                        position: 'absolute',
                        left: '-12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '12px',
                        height: '12px',
                        borderRadius: 'full',
                        bg: colors.accentColor,
                        border: `3px solid ${colors.contentBgColor}`,
                        boxShadow: `0 0 0 2px ${colors.accentColor}`,
                      }}
                    >
                      <Flex justify="space-between" align="start" gap={4}>
                        <Box flex="1">
                          <Flex align="center" gap={2} mb={2}>
                            <Text fontWeight="bold" color={colors.textColor} fontSize="lg">
                              {point.name}
                            </Text>
                            <Text fontSize="sm" color={colors.mutedTextColor}>
                              {formatRange(point)}
                            </Text>
                          </Flex>
                          <Text color={colors.textColor} fontSize="sm" mb={2}>
                            {point.description}
                          </Text>
                          {point.notes && (
                            <Box
                              mt={2}
                              p={2}
                              bg={colors.contentBgColor}
                              borderRadius="md"
                              borderLeft={`3px solid ${colors.accentColor}`}
                            >
                              <Text fontSize="sm" color={colors.textColor} fontStyle="italic">
                                {point.notes}
                              </Text>
                            </Box>
                          )}
                        </Box>
                        <Flex gap={2}>
                          <IconButton
                            size="sm"
                            bg={colors.dialogPrimaryBg}
                            color="white"
                            _hover={{ bg: colors.dialogPrimaryHoverBg }}
                            _active={{ bg: colors.dialogPrimaryActiveBg }}
                            boxShadow={colors.dialogPrimaryBoxShadow}
                            onClick={() => setSelectedPoint(point)}
                            p={2}
                            minW="32px"
                            h="32px"
                          >
                            <Edit2 size={16} />
                          </IconButton>
                          <IconButton
                            size="sm"
                            bg={colors.dialogDangerBg}
                            color="white"
                            _hover={{ bg: colors.dialogDangerHoverBg }}
                            _active={{ bg: colors.dialogDangerActiveBg }}
                            boxShadow={colors.dialogDangerBoxShadow}
                            onClick={() => setPointToDelete(point)}
                            p={2}
                            minW="32px"
                            h="32px"
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Flex>
                      </Flex>
                    </Box>
                  ))}
                </VStack>
              </Box>
            ))}
          </VStack>
        </Box>
      )}

      {/* Edit Point Dialog */}
      {selectedPoint && (
        <DialogWrapper
          isOpen={!!selectedPoint}
          onClose={() => setSelectedPoint(null)}
          maxW="700px"
          size="lg"
        >
          <DialogHeader
            title={selectedPoint.name}
            onClose={() => setSelectedPoint(null)}
            icon={Edit2}
            iconBg="blue.500"
          />
          <Box p={4}>
            <VStack gap={4} alignItems="start">
              <Box w="full">
                <Text fontSize="sm" color={colors.mutedTextColor} mb={2}>
                  {selectedPoint.description}
                </Text>
                <Text fontSize="sm" color={colors.mutedTextColor}>
                  {formatRange(selectedPoint)}
                </Text>
              </Box>

              <Field.Root w="full">
                <Field.Label>{t('editor.plotTimeline.notes')}</Field.Label>
                <Textarea
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  placeholder={t('editor.plotTimeline.notesPlaceholder')}
                  minHeight="150px"
                />
              </Field.Root>
            </VStack>

            <Flex justify="flex-end" gap={2} mt={4}>
              <DialogActionButton variant="secondary" onClick={() => setSelectedPoint(null)}>
                {t('editor.dialogs.cancel')}
              </DialogActionButton>
              <DialogActionButton variant="primary" onClick={handleUpdatePoint}>
                {t('editor.dialogs.confirm')}
              </DialogActionButton>
            </Flex>
          </Box>
        </DialogWrapper>
      )}

      {/* Delete Point Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!pointToDelete}
        onClose={() => setPointToDelete(null)}
        onConfirm={() => {
          if (pointToDelete) {
            deletePlotTimelinePoint(pointToDelete.id);
          }
          setPointToDelete(null);
        }}
        title={t('editor.plotTimeline.deletePoint')}
        message={t('editor.plotTimeline.deleteConfirmation')}
        confirmButtonText={t('editor.dialogs.delete')}
        cancelRef={cancelRef}
        isDestructive={true}
        additionalMessage={t('editor.dialogs.noUndo')}
      />
    </VStack>
  );
});
