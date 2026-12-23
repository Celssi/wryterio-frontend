'use client';

import {
  DialogActionButton,
  DialogHeader,
  DialogWrapper,
  Input,
  RadioButton,
  Toggle,
  useThemeValues,
} from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useEditorStateStore } from '@/stores';
import { Box, Dialog, Flex, Text } from '@chakra-ui/react';
import { AlertTriangle, Skull } from 'lucide-react';
import { observer } from 'mobx-react';
import { useState } from 'react';

interface DangerModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentWordCount: number;
}

export const DangerModeModal = observer(
  ({ isOpen, onClose, currentWordCount }: DangerModeModalProps) => {
    const editorStateStore = useEditorStateStore();
    const { t } = useLocalization();
    const { colors } = useThemeValues();

    const [goalType, setGoalType] = useState<'time' | 'words'>('time');
    const [goalValue, setGoalValue] = useState<number>(editorStateStore.dangerGoalValue || 15);
    const [extremeMode, setExtremeMode] = useState<boolean>(editorStateStore.dangerExtremeMode);
    const [confirmingExtreme, setConfirmingExtreme] = useState(false);

    const startDangerMode = () => {
      editorStateStore.setDangerGoalType(goalType);
      editorStateStore.setDangerGoalValue(goalValue);
      editorStateStore.setDangerExtremeMode(extremeMode);
      editorStateStore.toggleDangerMode(currentWordCount);
      setConfirmingExtreme(false);
      onClose();
    };

    const handleStartDangerMode = () => {
      if (extremeMode && !confirmingExtreme) {
        setConfirmingExtreme(true);
        return;
      }
      startDangerMode();
    };

    const handleClose = () => {
      setConfirmingExtreme(false);
      onClose();
    };

    return (
      <DialogWrapper isOpen={isOpen} onClose={handleClose} pt={{ base: '2vh', md: '10vh' }}>
        <DialogHeader
          title={
            confirmingExtreme
              ? t('editor.dangerMode.extremeConfirmTitle')
              : t('editor.dangerMode.title')
          }
          icon={AlertTriangle}
          onClose={handleClose}
          bg={colors.dangerBg}
          iconBg={colors.dangerIconBg}
          iconColor={colors.dangerIconColor}
          color={colors.dangerHeadingColor}
          borderBottomColor={colors.dangerBorderColor}
        />

        <Box px={6} py={5}>
          <Dialog.Body p={0} mb={5}>
            <Text fontWeight="medium" fontSize="md" mb={4}>
              {confirmingExtreme
                ? t('editor.dangerMode.extremeConfirmMessage')
                : t('editor.dangerMode.description')}
            </Text>

            {!confirmingExtreme && (
              <>
                <Box mb={4}>
                  <Text fontWeight="medium" fontSize="md" mb={2}>
                    {t('editor.dangerMode.setGoal')}
                  </Text>

                  <Flex direction="column" gap={3}>
                    <RadioButton
                      id="time-goal"
                      name="goal-type"
                      value="time"
                      checked={goalType === 'time'}
                      onChange={() => setGoalType('time')}
                      label={t('editor.dangerMode.timeBased')}
                      accentColor={colors.dangerHighlightBorderColor}
                    />
                    <RadioButton
                      id="words-goal"
                      name="goal-type"
                      value="words"
                      checked={goalType === 'words'}
                      onChange={() => setGoalType('words')}
                      label={t('editor.dangerMode.wordCountBased')}
                      accentColor={colors.dangerHighlightBorderColor}
                    />
                  </Flex>
                </Box>

                <Box mb={4}>
                  <Input
                    type="number"
                    value={goalValue}
                    onChange={e => setGoalValue(Number(e.target.value))}
                    min={1}
                    max={goalType === 'time' ? 120 : 10000}
                    label={
                      goalType === 'time'
                        ? t('editor.dangerMode.minutesToWrite')
                        : t('editor.dangerMode.wordsToWrite')
                    }
                  />
                </Box>

                <Box
                  p={3}
                  bg={colors.dangerHighlightBg}
                  borderRadius="md"
                  borderLeft="4px solid"
                  borderColor={colors.dangerHighlightBorderColor}
                  mt={6}
                  mb={2}
                >
                  <Flex align="center" mb={2} gap={2}>
                    <Skull color={colors.dangerTextColor} size={16} />
                    <Text fontWeight="bold" fontSize="sm" color={colors.dangerTextColor}>
                      {t('editor.dangerMode.extremeMode')}
                    </Text>
                  </Flex>

                  <Toggle
                    id="extreme-mode"
                    checked={extremeMode}
                    onChange={e => setExtremeMode(e.target.checked)}
                    description={t('editor.dangerMode.extremeModeWarning')}
                    activeColor={colors.dangerHighlightBorderColor}
                    inactiveColor={colors.dangerToggleBg}
                    textColor={colors.dangerTextColor}
                  />
                </Box>
              </>
            )}
          </Dialog.Body>

          <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
            <DialogActionButton
              variant="secondary"
              onClick={confirmingExtreme ? () => setConfirmingExtreme(false) : handleClose}
            >
              {confirmingExtreme
                ? t('editor.dangerMode.extremeConfirmBack')
                : t('editor.dialogs.cancel')}
            </DialogActionButton>
            <DialogActionButton variant="danger" onClick={handleStartDangerMode}>
              {confirmingExtreme
                ? t('editor.dangerMode.extremeConfirmButton')
                : t('editor.dangerMode.startButton')}
            </DialogActionButton>
          </Dialog.Footer>
        </Box>
      </DialogWrapper>
    );
  }
);
