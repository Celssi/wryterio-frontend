'use client';

import {
  DialogActionButton,
  Input,
  RadioButton,
  Toggle,
  useColorMode,
  useThemeValues,
} from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useEditorStateStore } from '@/stores';
import { Box, Dialog, Flex, Portal, Text } from '@chakra-ui/react';
import { AlertTriangle, Skull, X } from 'lucide-react';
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
    const { colors, elementStyles } = useThemeValues();
    const { colorMode } = useColorMode();
    const isDark = colorMode === 'dark';

    // Local state for the form - force 'time' as default
    const [goalType, setGoalType] = useState<'time' | 'words'>('time');
    const [goalValue, setGoalValue] = useState<number>(editorStateStore.dangerGoalValue || 15);
    const [extremeMode, setExtremeMode] = useState<boolean>(editorStateStore.dangerExtremeMode);

    const handleStartDangerMode = () => {
      // Use store actions to set values
      editorStateStore.setDangerGoalType(goalType);
      editorStateStore.setDangerGoalValue(goalValue);
      editorStateStore.setDangerExtremeMode(extremeMode);

      // Toggle danger mode on
      editorStateStore.toggleDangerMode(currentWordCount);

      // Close modal
      onClose();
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
              >
                <Box
                  bg={colors.dangerBg}
                  p={4}
                  borderBottomWidth="1px"
                  borderBottomColor={colors.dangerBorderColor}
                >
                  <Flex align="center" gap={3}>
                    <Box
                      bg={colors.dangerIconBg}
                      p={2}
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <AlertTriangle size={18} color={colors.dangerIconColor} />
                    </Box>
                    <Dialog.Title fontWeight="bold" fontSize="xl" color={colors.dangerHeadingColor}>
                      {t('editor.dangerMode.title')}
                    </Dialog.Title>
                  </Flex>
                </Box>

                <Box px={6} py={5}>
                  <Dialog.Body p={0} mb={5}>
                    <Text fontWeight="medium" fontSize="md" mb={4}>
                      {t('editor.dangerMode.description')}
                    </Text>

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
                      my={8}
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
                        description={
                          extremeMode
                            ? t('editor.dangerMode.extremeModeWarning')
                            : t('editor.dangerMode.description')
                        }
                        activeColor={colors.dangerHighlightBorderColor}
                        inactiveColor={colors.dangerToggleBg}
                        textColor={colors.dangerTextColor}
                      />
                    </Box>
                  </Dialog.Body>

                  <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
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
                    <DialogActionButton variant="danger" onClick={handleStartDangerMode}>
                      <Text as="span" color={colors.dangerIconColor}>
                        {t('editor.dangerMode.startButton')}
                      </Text>
                    </DialogActionButton>
                  </Dialog.Footer>
                </Box>
              </Dialog.Content>
            </Box>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    );
  }
);

export default DangerModeModal;
