'use client';

import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { useEditorStateStore } from '@/stores';
import { playSound } from '@/utils/soundUtils';
import { useEffect, useRef } from 'react';

export const usePomodoro = () => {
  const toast = useToast();
  const editorStateStore = useEditorStateStore();
  const {
    isPomodoroActive,
    pomodoroPhase,
    pomodoroTimeRemaining,
    pomodoroCycleCount,
    pomodoroTotalCycles,
  } = editorStateStore;
  const { t } = useLocalization();

  // Timer reference
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Format seconds to MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Update timer and handle phase transitions
  useEffect(() => {
    if (isPomodoroActive) {
      // Clear any existing interval
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }

      timerIntervalRef.current = setInterval(() => {
        // If time is up, move to the next phase
        if (pomodoroTimeRemaining <= 1) {
          // Clear the current interval
          clearInterval(timerIntervalRef.current as NodeJS.Timeout);
          timerIntervalRef.current = null;

          // Handle phase transition
          const currentPhase = pomodoroPhase;
          editorStateStore.advancePomodoroPhase();
          
          // Play sound effect for phase change
          playSound('pomodoro').catch(console.error);

          // Show notification based on completed phase
          if (currentPhase === 'work') {
            // Work session completed
            if (pomodoroCycleCount % pomodoroTotalCycles === 0) {
              toast.success(
                t('editor.pomodoro.longBreakTitle'),
                t('editor.pomodoro.longBreakMessage')
              );
            } else {
              toast.success(
                t('editor.pomodoro.shortBreakTitle'),
                t('editor.pomodoro.shortBreakMessage')
              );
            }
          } else {
            // Break completed
            toast.success(t('editor.pomodoro.workTitle'), t('editor.pomodoro.workMessage'));
          }
        } else {
          // Update remaining time
          editorStateStore.updatePomodoroTimeRemaining(pomodoroTimeRemaining - 1);
        }
      }, 1000);

      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
      };
    }
  }, [
    isPomodoroActive,
    pomodoroPhase,
    pomodoroTimeRemaining,
    pomodoroCycleCount,
    pomodoroTotalCycles,
    editorStateStore,
    t,
    toast,
  ]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  // Get current phase information
  const getCurrentPhaseInfo = () => {
    let label = '';
    let color = '';

    switch (pomodoroPhase) {
      case 'work':
        label = t('editor.pomodoro.workPhase');
        color = 'blue.500';
        break;
      case 'shortBreak':
        label = t('editor.pomodoro.shortBreakPhase');
        color = 'green.500';
        break;
      case 'longBreak':
        label = t('editor.pomodoro.longBreakPhase');
        color = 'purple.500';
        break;
    }

    return { label, color };
  };

  return {
    isPomodoroActive,
    pomodoroPhase,
    pomodoroTimeRemaining,
    pomodoroCycleCount,
    formatTime,
    getCurrentPhaseInfo,
  };
};
