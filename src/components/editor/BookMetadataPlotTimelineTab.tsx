'use client';

import { Button, Input, MarkdownTextarea, Textarea, useThemeValues } from '@/components/ui';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { useLocalization } from '@/hooks';
import type { PlotTimelinePoint } from '@/models/content';
import { useBookMetadataStore, useBookStateStore } from '@/stores';
import { Badge, Box, Field, Flex, IconButton, Text, VStack } from '@chakra-ui/react';
import { Edit2, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { RefObject, useEffect, useRef, useState } from 'react';

const getActLabel = (act: number | string): string => {
  if (typeof act === 'string') return act;
  switch (act) {
    case 0:
      return 'Custom';
    case 1:
      return 'Act 1';
    case 2:
      return 'Act 2A';
    case 3:
      return 'Act 2B';
    case 4:
      return 'Act 3';
    default:
      return 'Custom';
  }
};

const getActColor = (act: number | string): string => {
  if (typeof act === 'string') return 'gray';
  switch (act) {
    case 0:
      return 'gray';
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
  const {
    generatePlotTimeline,
    updatePlotTimelinePoint,
    deletePlotTimelinePoint,
    addPlotTimelinePoint,
    clearPlotTimeline,
    addPlotTimelineCustomAct,
    removePlotTimelineCustomAct,
  } = useBookMetadataStore();

  const [selectedPoint, setSelectedPoint] = useState<PlotTimelinePoint | null>(null);
  const [pointToDelete, setPointToDelete] = useState<PlotTimelinePoint | null>(null);
  const [clearAllConfirm, setClearAllConfirm] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editAct, setEditAct] = useState<number | string>(0);

  // New plot point form
  const [newPointName, setNewPointName] = useState('');
  const [newPointDescription, setNewPointDescription] = useState('');
  const [newPointPercentageStart, setNewPointPercentageStart] = useState('0');
  const [newPointPercentageEnd, setNewPointPercentageEnd] = useState('0');
  const [newPointAct, setNewPointAct] = useState<number | string>(0);

  // Custom act management
  const [newActName, setNewActName] = useState('');

  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  if (!currentBook) return null;

  const plotTimeline = currentBook.plotTimeline || [];
  const targetWordCount = currentBook.targetWordCount
    ? parseInt(currentBook.targetWordCount)
    : null;
  const hasTimeline = plotTimeline.length > 0;

  // Calculate word count for a percentage
  const getWordCount = (percentage: number) => {
    if (!targetWordCount) return null;
    return Math.round((targetWordCount * percentage) / 100);
  };

  const customActs = currentBook.plotTimelineCustomActs || [];

  // Group timeline points by act
  const pointsByAct = plotTimeline.reduce(
    (acc, point) => {
      const key = point.act;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(point);
      return acc;
    },
    {} as Record<number | string, PlotTimelinePoint[]>
  );

  // Sort acts: 1, 2, 3, 4 first (Save the Cat), then 0 (Custom), then custom acts alphabetically
  const PREDEFINED_ACTS = ['1', '2', '3', '4', '0'];
  const sortedActs = Object.keys(pointsByAct).sort((a, b) => {
    const aIdx = PREDEFINED_ACTS.indexOf(a);
    const bIdx = PREDEFINED_ACTS.indexOf(b);
    if (aIdx >= 0 && bIdx >= 0) return aIdx - bIdx;
    if (aIdx >= 0) return -1;
    if (bIdx >= 0) return 1;
    return a.localeCompare(b);
  });

  // Set edit fields when a point is selected
  useEffect(() => {
    if (selectedPoint) {
      setEditName(selectedPoint.name);
      setEditDescription(selectedPoint.description);
      setEditNotes(selectedPoint.notes || '');
      setEditAct(selectedPoint.act);
    }
  }, [selectedPoint]);

  const handleUpdatePoint = () => {
    if (selectedPoint) {
      updatePlotTimelinePoint(selectedPoint.id, {
        ...selectedPoint,
        name: editName,
        description: editDescription,
        notes: editNotes,
        act: editAct,
      });
      setSelectedPoint(null);
    }
  };

  const handleAddCustomAct = () => {
    const trimmed = newActName.trim();
    if (trimmed && !customActs.includes(trimmed)) {
      addPlotTimelineCustomAct(trimmed);
      setNewActName('');
    }
  };

  const handleAddNewPoint = () => {
    const percentageStart = parseInt(newPointPercentageStart);
    const percentageEnd = parseInt(newPointPercentageEnd);

    if (
      newPointName.trim() &&
      newPointDescription.trim() &&
      !isNaN(percentageStart) &&
      !isNaN(percentageEnd) &&
      percentageStart >= 0 &&
      percentageStart <= 100 &&
      percentageEnd >= 0 &&
      percentageEnd <= 100
    ) {
      const actValue =
        typeof newPointAct === 'string' && ['0', '1', '2', '3', '4'].includes(newPointAct)
          ? parseInt(newPointAct, 10)
          : newPointAct;

      addPlotTimelinePoint({
        name: newPointName,
        description: newPointDescription,
        percentageStart,
        percentageEnd,
        act: actValue,
      });

      // Reset form
      setNewPointName('');
      setNewPointDescription('');
      setNewPointPercentageStart('0');
      setNewPointPercentageEnd('0');
      setNewPointAct(0);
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

      if (isRange) {
        return `${percentageDisplay} (${wordStart?.toLocaleString()} - ${wordEnd?.toLocaleString()} words)`;
      }
      return `${percentageDisplay} (${wordStart?.toLocaleString()} words)`;
    }

    return percentageDisplay;
  };

  return (
    <VStack gap={4} p={4} alignItems="start" w="full">
      {/* Description and Generate Template - shown when empty or as option when has timeline */}
      <Box w="full" maxW="900px" borderBottom={`1px solid ${colors.borderColor}`} pb={6}>
        <Text mb={4} color={colors.textColor}>
          {t('editor.plotTimeline.description')}
        </Text>
        <Button
          onClick={() => {
              const plotPoints = [
                {
                  name: t('editor.plotTimeline.points.openingImage.name'),
                  description: t('editor.plotTimeline.points.openingImage.description'),
                  percentageStart: 0,
                  percentageEnd: 1,
                  act: 1 as const,
                },
                {
                  name: t('editor.plotTimeline.points.themeStated.name'),
                  description: t('editor.plotTimeline.points.themeStated.description'),
                  percentageStart: 5,
                  percentageEnd: 5,
                  act: 1 as const,
                },
                {
                  name: t('editor.plotTimeline.points.setup.name'),
                  description: t('editor.plotTimeline.points.setup.description'),
                  percentageStart: 1,
                  percentageEnd: 10,
                  act: 1 as const,
                },
                {
                  name: t('editor.plotTimeline.points.catalyst.name'),
                  description: t('editor.plotTimeline.points.catalyst.description'),
                  percentageStart: 10,
                  percentageEnd: 10,
                  act: 1 as const,
                },
                {
                  name: t('editor.plotTimeline.points.debate.name'),
                  description: t('editor.plotTimeline.points.debate.description'),
                  percentageStart: 10,
                  percentageEnd: 20,
                  act: 1 as const,
                },
                {
                  name: t('editor.plotTimeline.points.breakIntoTwo.name'),
                  description: t('editor.plotTimeline.points.breakIntoTwo.description'),
                  percentageStart: 20,
                  percentageEnd: 20,
                  act: 1 as const,
                },
                {
                  name: t('editor.plotTimeline.points.bStory.name'),
                  description: t('editor.plotTimeline.points.bStory.description'),
                  percentageStart: 22,
                  percentageEnd: 22,
                  act: 2 as const,
                },
                {
                  name: t('editor.plotTimeline.points.funAndGames.name'),
                  description: t('editor.plotTimeline.points.funAndGames.description'),
                  percentageStart: 20,
                  percentageEnd: 50,
                  act: 2 as const,
                },
                {
                  name: t('editor.plotTimeline.points.midpoint.name'),
                  description: t('editor.plotTimeline.points.midpoint.description'),
                  percentageStart: 50,
                  percentageEnd: 50,
                  act: 2 as const,
                },
                {
                  name: t('editor.plotTimeline.points.badGuysCloseIn.name'),
                  description: t('editor.plotTimeline.points.badGuysCloseIn.description'),
                  percentageStart: 50,
                  percentageEnd: 75,
                  act: 3 as const,
                },
                {
                  name: t('editor.plotTimeline.points.allIsLost.name'),
                  description: t('editor.plotTimeline.points.allIsLost.description'),
                  percentageStart: 75,
                  percentageEnd: 75,
                  act: 3 as const,
                },
                {
                  name: t('editor.plotTimeline.points.darkNightOfTheSoul.name'),
                  description: t('editor.plotTimeline.points.darkNightOfTheSoul.description'),
                  percentageStart: 75,
                  percentageEnd: 80,
                  act: 3 as const,
                },
                {
                  name: t('editor.plotTimeline.points.breakIntoThree.name'),
                  description: t('editor.plotTimeline.points.breakIntoThree.description'),
                  percentageStart: 80,
                  percentageEnd: 80,
                  act: 3 as const,
                },
                {
                  name: t('editor.plotTimeline.points.finale.name'),
                  description: t('editor.plotTimeline.points.finale.description'),
                  percentageStart: 80,
                  percentageEnd: 99,
                  act: 4 as const,
                },
                {
                  name: t('editor.plotTimeline.points.finalImage.name'),
                  description: t('editor.plotTimeline.points.finalImage.description'),
                  percentageStart: 99,
                  percentageEnd: 100,
                  act: 4 as const,
                },
              ];
              generatePlotTimeline(plotPoints);
            }}
            boxShadow={elementStyles.boxShadowLg}
          >
            <Flex align="center" gap={2}>
              <Sparkles size={16} />
              <Text>{t('editor.plotTimeline.generateTemplate')}</Text>
            </Flex>
          </Button>
        </Box>

      {/* Custom Acts Management */}
      <Box
        w="full"
        maxW="900px"
        p={4}
        borderRadius="md"
        border="1px solid"
        borderColor={colors.borderColor}
        bg={colors.contentBgColor}
      >
        <Text fontWeight="bold" mb={3} color={colors.textColor}>
          {t('editor.plotTimeline.customActs')}
        </Text>
        <VStack gap={2} alignItems="start" w="full">
          {customActs.map(actName => (
            <Flex key={actName} align="center" gap={2} w="full">
              <Text color={colors.textColor}>{actName}</Text>
              <IconButton
                size="xs"
                variant="ghost"
                colorPalette="red"
                onClick={() => removePlotTimelineCustomAct(actName)}
                aria-label={t('editor.plotTimeline.removeAct')}
              >
                <X size={14} />
              </IconButton>
            </Flex>
          ))}
          <Flex gap={2} w="full" maxW="300px">
            <Input
              value={newActName}
              onChange={e => setNewActName(e.target.value)}
              placeholder={t('editor.plotTimeline.addActPlaceholder')}
              onKeyDown={e => e.key === 'Enter' && handleAddCustomAct()}
            />
            <Button size="sm" onClick={handleAddCustomAct} disabled={!newActName.trim()}>
              {t('editor.plotTimeline.addCustomAct')}
            </Button>
          </Flex>
        </VStack>
      </Box>

      {/* Add New Plot Point Form - always visible so user can start manually or add to existing */}
      <Box
        w="full"
        maxW="900px"
        p={4}
        borderRadius="md"
        border="1px solid"
        borderColor={colors.borderColor}
        bg={colors.contentBgColor}
      >
        <Text fontWeight="bold" mb={3} color={colors.textColor}>
          {t('editor.plotTimeline.addNewPoint')}
        </Text>
        <VStack gap={3} alignItems="start">
          <Field.Root>
            <Field.Label>{t('editor.plotTimeline.pointName')}</Field.Label>
            <Input
              value={newPointName}
              onChange={e => setNewPointName(e.target.value)}
              placeholder={t('editor.plotTimeline.pointNamePlaceholder')}
            />
          </Field.Root>

          <Field.Root>
            <Field.Label>{t('editor.plotTimeline.pointDescription')}</Field.Label>
            <MarkdownTextarea
              value={newPointDescription}
              onChange={e => setNewPointDescription(e.target.value)}
              placeholder={t('editor.plotTimeline.pointDescriptionPlaceholder')}
              minHeight="80px"
            />
          </Field.Root>

          <Flex gap={3} w="full" wrap="wrap">
            <Field.Root flex="1" minW="120px">
              <Field.Label>{t('editor.plotTimeline.percentageStart')}</Field.Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={newPointPercentageStart}
                onChange={e => setNewPointPercentageStart(e.target.value)}
              />
            </Field.Root>

            <Field.Root flex="1" minW="120px">
              <Field.Label>{t('editor.plotTimeline.percentageEnd')}</Field.Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={newPointPercentageEnd}
                onChange={e => setNewPointPercentageEnd(e.target.value)}
              />
            </Field.Root>

            <Field.Root flex="1" minW="120px">
              <Field.Label>{t('editor.plotTimeline.act')}</Field.Label>
              <select
                value={typeof newPointAct === 'number' ? String(newPointAct) : newPointAct}
                onChange={e => {
                  const v = e.target.value;
                  if (['0', '1', '2', '3', '4'].includes(v)) {
                    setNewPointAct(parseInt(v, 10));
                  } else {
                    setNewPointAct(v);
                  }
                }}
                style={{
                  padding: '8px',
                  borderRadius: '4px',
                  border: `1px solid ${colors.borderColor}`,
                  backgroundColor: colors.textareaHoverBg,
                  color: colors.textColor,
                  width: '100%',
                }}
              >
                <option value="0">{t('editor.plotTimeline.actCustom')}</option>
                <option value="1">Act 1</option>
                <option value="2">Act 2A</option>
                <option value="3">Act 2B</option>
                <option value="4">Act 3</option>
                {customActs.map(name => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Field.Root>
          </Flex>

          <Button
            onClick={handleAddNewPoint}
            disabled={
              !newPointName.trim() ||
              !newPointDescription.trim() ||
              isNaN(parseInt(newPointPercentageStart)) ||
              isNaN(parseInt(newPointPercentageEnd))
            }
            size="sm"
          >
            <Flex align="center" gap={2}>
              <Plus size={14} />
              <Text>{t('editor.plotTimeline.addPoint')}</Text>
            </Flex>
          </Button>
        </VStack>
      </Box>

      {/* Timeline Display */}
      {hasTimeline && (
        <Box w="full" maxW="900px">
          {/* Actions Bar */}
          <Flex mb={4} gap={2} wrap="wrap">
            <Button
              onClick={() => setClearAllConfirm(true)}
              variant="outline"
              colorPalette="red"
              size="sm"
            >
              <Flex align="center" gap={2}>
                <Trash2 size={14} />
                <Text>{t('editor.plotTimeline.clearAll')}</Text>
              </Flex>
            </Button>
          </Flex>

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
                          <Box fontSize="sm" mb={2}>
                            <MarkdownRenderer content={point.description} compact />
                          </Box>
                          {point.notes && (
                            <Box
                              mt={2}
                              p={2}
                              bg={colors.contentBgColor}
                              borderRadius="md"
                              borderLeft={`3px solid ${colors.accentColor}`}
                              fontSize="sm"
                              fontStyle="italic"
                            >
                              <MarkdownRenderer content={point.notes} compact />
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
            title={t('editor.plotTimeline.editPoint')}
            onClose={() => setSelectedPoint(null)}
            icon={Edit2}
            iconBg="blue.500"
          />
          <Box p={4}>
            <VStack gap={4} alignItems="start">
              <Box w="full">
                <Text fontSize="sm" color={colors.mutedTextColor} mb={2}>
                  {formatRange(selectedPoint)}
                </Text>
              </Box>

              <Field.Root w="full">
                <Field.Label>{t('editor.plotTimeline.pointName')}</Field.Label>
                <Textarea
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  placeholder={t('editor.plotTimeline.pointNamePlaceholder')}
                  minHeight="60px"
                  resize="vertical"
                />
              </Field.Root>

              <Field.Root w="full">
                <Field.Label>{t('editor.plotTimeline.pointDescription')}</Field.Label>
                <MarkdownTextarea
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  placeholder={t('editor.plotTimeline.pointDescriptionPlaceholder')}
                  minHeight="100px"
                />
              </Field.Root>

              <Field.Root w="full">
                <Field.Label>{t('editor.plotTimeline.notes')}</Field.Label>
                <MarkdownTextarea
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  placeholder={t('editor.plotTimeline.notesPlaceholder')}
                  minHeight="150px"
                />
              </Field.Root>

              <Field.Root w="full">
                <Field.Label>{t('editor.plotTimeline.act')}</Field.Label>
                <select
                  value={typeof editAct === 'number' ? String(editAct) : editAct}
                  onChange={e => {
                    const v = e.target.value;
                    if (['0', '1', '2', '3', '4'].includes(v)) {
                      setEditAct(parseInt(v, 10));
                    } else {
                      setEditAct(v);
                    }
                  }}
                  style={{
                    padding: '8px',
                    borderRadius: '4px',
                    border: `1px solid ${colors.borderColor}`,
                    backgroundColor: colors.textareaHoverBg,
                    color: colors.textColor,
                    width: '100%',
                  }}
                >
                  <option value="0">{t('editor.plotTimeline.actCustom')}</option>
                  <option value="1">Act 1</option>
                  <option value="2">Act 2A</option>
                  <option value="3">Act 2B</option>
                  <option value="4">Act 3</option>
                  {customActs.map(name => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field.Root>
            </VStack>

            <Flex justify="flex-end" gap={2} mt={4}>
              <DialogActionButton variant="secondary" onClick={() => setSelectedPoint(null)}>
                {t('editor.dialogs.cancel')}
              </DialogActionButton>
              <DialogActionButton
                variant="primary"
                onClick={handleUpdatePoint}
                disabled={!editName.trim() || !editDescription.trim()}
              >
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

      {/* Clear All Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={clearAllConfirm}
        onClose={() => setClearAllConfirm(false)}
        onConfirm={() => {
          clearPlotTimeline();
          setClearAllConfirm(false);
        }}
        title={t('editor.plotTimeline.clearAll')}
        message={t('editor.plotTimeline.clearAllConfirmation')}
        confirmButtonText={t('editor.dialogs.delete')}
        cancelRef={cancelRef}
        isDestructive={true}
        additionalMessage={t('editor.dialogs.noUndo')}
      />
    </VStack>
  );
});
