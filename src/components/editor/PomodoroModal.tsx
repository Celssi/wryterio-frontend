'use client';

import {
  DialogActionButton,
  DialogHeader,
  DialogWrapper,
  Input,
  useThemeValues,
} from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useEditorStateStore } from '@/stores';
import { Box, Dialog, Flex, Text } from '@chakra-ui/react';
import { Clock, Timer } from 'lucide-react';
import { observer } from 'mobx-react';
import { useState } from 'react';

interface PomodoroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PomodoroModal = observer(({ isOpen, onClose }: PomodoroModalProps) => {
  const editorStateStore = useEditorStateStore();
  const { t } = useLocalization();
  const { colorMode } = useThemeValues();
  const isDark = colorMode === 'dark';

  const headerBg = isDark ? '#2A4365' : '#EBF8FF';
  const headerAccent = isDark ? '#2C5282' : '#BEE3F8';
  const headerText = isDark ? '#90CDF4' : '#3182CE';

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
    editorStateStore.setPomodoroWorkDuration(workDuration);
    editorStateStore.setPomodoroShortBreakDuration(shortBreakDuration);
    editorStateStore.setPomodoroLongBreakDuration(longBreakDuration);
    editorStateStore.setPomodoroTotalCycles(totalCycles);
    editorStateStore.togglePomodoro();
    onClose();
  };

  return (
    <DialogWrapper isOpen={isOpen} onClose={onClose} pt={{ base: '2vh', md: '10vh' }}>
      <DialogHeader
        title={t('editor.pomodoro.title')}
        icon={Timer}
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
            bg={headerBg}
            borderRadius="md"
            borderLeftWidth="4px"
            borderLeftStyle="solid"
            borderLeftColor={headerText}
            my={4}
          >
            <Flex align="center" mb={2} gap={2}>
              <Clock size={16} color={headerText} />
              <Text fontWeight="bold" fontSize="sm" color={headerText}>
                {t('editor.pomodoro.technique')}
              </Text>
            </Flex>

            <Text color={headerText} fontSize="sm">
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
    </DialogWrapper>
  );
});
