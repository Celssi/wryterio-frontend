'use client';

import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { useBookStateStore, useChapterOperationsStore, useEditorStateStore } from '@/stores';
import { playSound, stopSound } from '@/utils/soundUtils';
import { countWords } from '@/utils/wordCountUtils';
import { useEffect, useRef, useState } from 'react';

export const useDangerMode = (currentChapterId?: string) => {
  const toast = useToast();
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const editorStateStore = useEditorStateStore();
  const {
    isDangerMode,
    dangerIsIdle,
    dangerExtremeMode,
    dangerGoalType,
    dangerGoalValue,
    dangerLastTypingTime,
  } = editorStateStore;
  const { t } = useLocalization();

  // State for tracking the countdown
  const [extremeModeTimeRemaining, setExtremeModeTimeRemaining] = useState<number>(20);

  // For tracking idle time in danger mode
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const deleteTimerRef = useRef<NodeJS.Timeout | null>(null);
  const goalCheckerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSoundPlayedRef = useRef<number>(0);

  // Function to handle danger sound with rate limiting
  const playDangerSound = async () => {
    const now = Date.now();
    // Only play sound if at least 2 seconds have passed since last play
    if (now - lastSoundPlayedRef.current >= 2000) {
      await playSound('danger', true).catch(console.error); // Set loop to true
      lastSoundPlayedRef.current = now;
    }
  };

  const isCountingDown =
    isDangerMode && dangerExtremeMode && dangerIsIdle && dangerLastTypingTime > 0;
  const displayExtremeModeTimeRemaining = isCountingDown ? extremeModeTimeRemaining : 10;

  // Update countdown timer when in extreme danger mode and idle
  useEffect(() => {
    if (!isCountingDown) {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      return;
    }

    const intervalId = setInterval(async () => {
      const idleTime = Math.floor((Date.now() - dangerLastTypingTime) / 1000);
      const deletionTimeRemaining = Math.max(0, 10 - (idleTime - 10));

      if (deletionTimeRemaining === 0) {
        if (deleteTimerRef.current) {
          clearTimeout(deleteTimerRef.current);
          deleteTimerRef.current = null;
        }

        clearInterval(intervalId);
        countdownIntervalRef.current = null;

        if (currentChapterId) {
          await chapterOperationsStore.deleteChapter(currentChapterId, true);
          editorStateStore.toggleDangerMode();
          toast.error(t('editor.dangerMode.deletedTitle'), t('editor.dangerMode.deletedMessage'));
        }
        return;
      }

      setExtremeModeTimeRemaining(deletionTimeRemaining);
    }, 100);

    countdownIntervalRef.current = intervalId;

    return () => {
      clearInterval(intervalId);
    };
  }, [
    isCountingDown,
    dangerLastTypingTime,
    currentChapterId,
    t,
    chapterOperationsStore,
    editorStateStore,
    toast,
  ]);

  // Handle typing in danger mode
  const handleDangerModeTyping = () => {
    if (!isDangerMode) return;

    // Reset idle state if it was set
    if (dangerIsIdle) {
      editorStateStore.setDangerIdleState(false);
      // Stop the danger sound immediately when typing resumes
      stopSound('danger');
    }

    // Update last typing time
    editorStateStore.updateDangerLastTypingTime();

    // Clear any existing timers
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }

    // Set new idle timer
    idleTimerRef.current = setTimeout(async () => {
      editorStateStore.setDangerIdleState(true);
      await playDangerSound(); // Play looping sound when entering idle state

      if (dangerExtremeMode) {
        // Start countdown for extreme mode
        setExtremeModeTimeRemaining(20);
        let timeLeft = 20;

        countdownIntervalRef.current = setInterval(async () => {
          timeLeft--;
          setExtremeModeTimeRemaining(timeLeft);

          if (timeLeft <= 5) {
            await playDangerSound(); // Play looping sound during last 5 seconds
          }

          if (timeLeft <= 0) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
            }
          }
        }, 1000);

        // Set delete timer for extreme mode
        deleteTimerRef.current = setTimeout(async () => {
          if (currentChapterId) {
            stopSound('danger'); // Stop the danger sound when chapter is deleted
            await chapterOperationsStore.deleteChapter(currentChapterId);
            toast.error(t('editor.dangerMode.deletedTitle'), t('editor.dangerMode.deletedMessage'));
            editorStateStore.toggleDangerMode();
          }
        }, 20000);
      }
    }, 10000);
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

  // Stop danger sound and clean up timers when danger mode is turned off or on unmount
  useEffect(() => {
    if (!isDangerMode) {
      stopSound('danger');
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
        deleteTimerRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      editorStateStore.setDangerIdleState(false);
    }

    return () => {
      stopSound('danger');
      const idleTimer = idleTimerRef.current;
      const deleteTimer = deleteTimerRef.current;
      const goalChecker = goalCheckerRef.current;
      const countdownInterval = countdownIntervalRef.current;
      if (idleTimer) clearTimeout(idleTimer);
      if (deleteTimer) clearTimeout(deleteTimer);
      if (goalChecker) clearInterval(goalChecker);
      if (countdownInterval) clearInterval(countdownInterval);
    };
  }, [isDangerMode, editorStateStore]);

  return {
    isDangerMode,
    dangerIsIdle,
    dangerExtremeMode,
    extremeModeTimeRemaining: displayExtremeModeTimeRemaining,
    handleDangerModeTyping,
  };
};
