'use client';

import { useLocalization } from '@/hooks/useLocalization';
import { useToast } from '@/hooks/useToast';
import { useBookStateStore, useChapterOperationsStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { keyframes } from '@emotion/react';
import { useEffect, useRef } from 'react';

export const useDangerMode = (currentChapterId?: string) => {
  const toast = useToast();
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const editorStateStore = useEditorStateStore();
  const { isDangerMode, dangerIsIdle, dangerExtremeMode, dangerGoalType, dangerGoalValue } =
    editorStateStore;
  const { t } = useLocalization();

  // For tracking idle time in danger mode
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const deleteTimerRef = useRef<NodeJS.Timeout | null>(null);
  const goalCheckerRef = useRef<NodeJS.Timeout | null>(null);

  // Define animations for danger mode
  const pulseAnimation = keyframes`
    0% { box-shadow: 0 0 0 0 rgba(229, 62, 62, 0.4); }
    70% { box-shadow: 0 0 0 10px rgba(229, 62, 62, 0); }
    100% { box-shadow: 0 0 0 0 rgba(229, 62, 62, 0); }
  `;

  const bgPulseAnimation = keyframes`
    0% { background-color: rgba(229, 62, 62, 0); }
    50% { background-color: rgba(229, 62, 62, 0.1); }
    100% { background-color: rgba(229, 62, 62, 0); }
  `;

  const extremeBgPulseAnimation = keyframes`
    0% { background-color: rgba(229, 62, 62, 0); }
    50% { background-color: rgba(229, 62, 62, 0.2); }
    100% { background-color: rgba(229, 62, 62, 0); }
  `;

  // Handle typing in danger mode
  const handleDangerModeTyping = () => {
    if (isDangerMode) {
      editorStateStore.updateDangerLastTypingTime();

      // Reset timers
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }

      // Set new idle timer
      idleTimerRef.current = setTimeout(() => {
        if (isDangerMode) {
          editorStateStore.setDangerIdleState(true);

          // If extreme mode is enabled, set a timer to delete the chapter
          if (dangerExtremeMode) {
            deleteTimerRef.current = setTimeout(async () => {
              if (currentChapterId && isDangerMode && dangerExtremeMode) {
                // Delete the chapter
                await chapterOperationsStore.deleteChapter(currentChapterId);

                // Turn off danger mode
                editorStateStore.toggleDangerMode();

                // Show notification
                toast.error(
                  t('editor.dangerMode.deletedTitle'),
                  t('editor.dangerMode.deletedMessage')
                );
              }
            }, 10000); // Additional 10 seconds after idle (total 20s)
          }
        }
      }, 10000); // 10 seconds of inactivity
    }
  };

  // Check if goal has been reached in danger mode
  useEffect(() => {
    if (isDangerMode && currentChapterId) {
      // Clean up any existing goal checker interval
      if (goalCheckerRef.current) {
        clearInterval(goalCheckerRef.current);
      }

      // Set up a regular goal checking interval
      goalCheckerRef.current = setInterval(() => {
        // Find the current chapter from the current book's chapters
        const currentChapter = bookStateStore.currentBook?.chapters.find(
          chapter => chapter.id === currentChapterId
        );

        if (!currentChapter) return;

        const currentWordCount = countWords(currentChapter.content);
        const goalReached = editorStateStore.checkDangerModeGoalReached(currentWordCount);

        if (goalReached) {
          // Clear the interval to prevent multiple notifications
          if (goalCheckerRef.current) {
            clearInterval(goalCheckerRef.current);
          }

          // Get the appropriate message based on goal type
          const goalTypeText =
            dangerGoalType === 'time'
              ? t('editor.dangerMode.minutes')
              : t('editor.dangerMode.words');

          // Goal has been reached, turn off danger mode
          editorStateStore.toggleDangerMode();

          // Show congratulatory notification
          toast.success(
            t('editor.dangerMode.goalReachedTitle'),
            t('editor.dangerMode.goalReachedMessage', {
              goal: dangerGoalValue,
              type: goalTypeText,
            })
          );
        }
      }, 1000); // Check every second

      return () => {
        if (goalCheckerRef.current) {
          clearInterval(goalCheckerRef.current);
        }
      };
    }
  }, [
    isDangerMode,
    currentChapterId,
    bookStateStore,
    editorStateStore,
    toast,
    t,
    dangerGoalType,
    dangerGoalValue,
  ]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }
      if (goalCheckerRef.current) {
        clearInterval(goalCheckerRef.current);
      }
    };
  }, []);

  return {
    isDangerMode,
    dangerIsIdle,
    dangerExtremeMode,
    handleDangerModeTyping,
    animations: {
      pulseAnimation,
      bgPulseAnimation,
      extremeBgPulseAnimation,
    },
  };
};
