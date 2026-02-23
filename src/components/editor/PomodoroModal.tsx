'use client';

import { DialogActionButton, Input, useColorMode, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useEditorStateStore } from '@/stores';
import { Box, Dialog, Flex, Portal, Text } from '@chakra-ui/react';
import { Clock, Timer, X } from 'lucide-react';
import { observer } from 'mobx-react';
import { useState } from 'react';

interface PomodoroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PomodoroModal = observer(({ isOpen, onClose }: PomodoroModalProps) => {
  const editorStateStore = useEditorStateStore();
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Local state for the form
  const [workDuration, setWorkDuration] = useState<number>(
    editorStateStore.pomodoroWorkDuration || 25
  );
  const [shortBreakDuration, setShortBreakDuration] = useState<number>(
    editorStateStore.pomodoroShortBreakDuration || 5
  );
  const [longBreakDuration, setLongBreakDuration] = useState<number>(
    editorStateStore.pomodoroLongBreakDuration || 15
  );
  const [totalCycles, setTotalCycles] = useState<number>(editorStateStore.pomodoroTotalCycles || 4);

  const handleStartPomodoro = () => {
    // Use store actions to set values
    editorStateStore.setPomodoroWorkDuration(workDuration);
    editorStateStore.setPomodoroShortBreakDuration(shortBreakDuration);
    editorStateStore.setPomodoroLongBreakDuration(longBreakDuration);
    editorStateStore.setPomodoroTotalCycles(totalCycles);

    // Toggle pomodoro on
    editorStateStore.togglePomodoro();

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
                    <Timer size={18} color={isDark ? '#90CDF4' : '#3182CE'} />
                  </Box>
                  <Dialog.Title
                    fontWeight="bold"
                    fontSize="xl"
                    color={isDark ? '#90CDF4' : '#3182CE'}
                  >
                    {t('editor.pomodoro.title')}
                  </Dialog.Title>
                </Flex>
              </Box>

              <Box px={6} py={5}>
                <Dialog.Body p={0} mb={5} gap={4} display="flex" flexDirection="column">
                  <Text fontWeight="medium" fontSize="md" mb={4}>
                    {t('editor.pomodoro.description')}
                  </Text>

                  <Input
                    type="number"
                    value={workDuration}
                    onChange={e => setWorkDuration(Number(e.target.value))}
                    min={1}
                    max={120}
                    label={t('editor.pomodoro.workDuration')}
                  />

                  <Input
                    type="number"
                    value={shortBreakDuration}
                    onChange={e => setShortBreakDuration(Number(e.target.value))}
                    min={1}
                    max={60}
                    label={t('editor.pomodoro.shortBreakDuration')}
                  />

                  <Input
                    type="number"
                    value={longBreakDuration}
                    onChange={e => setLongBreakDuration(Number(e.target.value))}
                    min={1}
                    max={60}
                    label={t('editor.pomodoro.longBreakDuration')}
                  />

                  <Input
                    type="number"
                    value={totalCycles}
                    onChange={e => setTotalCycles(Number(e.target.value))}
                    min={1}
                    max={10}
                    label={t('editor.pomodoro.totalCycles')}
                  />

                  <Box
                    p={3}
                    bg={isDark ? '#2A4365' : '#EBF8FF'}
                    borderRadius="md"
                    borderLeftWidth="4px"
                    borderLeftStyle="solid"
                    borderLeftColor={isDark ? '#90CDF4' : '#3182CE'}
                    my={4}
                  >
                    <Flex align="center" mb={2} gap={2}>
                      <Clock size={16} color={isDark ? '#90CDF4' : '#3182CE'} />
                      <Text fontWeight="bold" fontSize="sm" color={isDark ? '#90CDF4' : '#3182CE'}>
                        {t('editor.pomodoro.technique')}
                      </Text>
                    </Flex>

                    <Text color={isDark ? '#90CDF4' : '#3182CE'} fontSize="sm">
                      {t('editor.pomodoro.techniqueDescription')}
                    </Text>
                  </Box>
                </Dialog.Body>

                <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
                  <DialogActionButton onClick={handleStartPomodoro}>
                    {t('editor.pomodoro.startButton')}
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
