'use client';

import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { useBookStateStore, useChapterOperationsStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { playSound, stopSound } from '@/utils/soundUtils';
import { keyframes } from '@emotion/react';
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

  // Function to handle danger sound with rate limiting
  const playDangerSound = async () => {
    const now = Date.now();
    // Only play sound if at least 2 seconds have passed since last play
    if (now - lastSoundPlayedRef.current >= 2000) {
      await playSound('danger', true).catch(console.error); // Set loop to true
      lastSoundPlayedRef.current = now;
    }
  };

  // Update countdown timer when in extreme danger mode and idle
  useEffect(() => {
    if (isDangerMode && dangerExtremeMode && dangerIsIdle && dangerLastTypingTime > 0) {
      // Create a countdown interval
      const intervalId = setInterval(async () => {
        const idleTime = Math.floor((Date.now() - dangerLastTypingTime) / 1000);
        // Idle time is 10 seconds, after which we start the 10-second countdown to deletion (total 20s)
        const deletionTimeRemaining = Math.max(0, 10 - (idleTime - 10));

        // Execute deletion when timer reaches zero
        if (deletionTimeRemaining === 0 && extremeModeTimeRemaining > 0) {
          // Clear any existing delete timer as we're handling it directly
          if (deleteTimerRef.current) {
            clearTimeout(deleteTimerRef.current);
            deleteTimerRef.current = null;
          }

          // Stop this interval to prevent multiple deletions
          clearInterval(intervalId);
          countdownIntervalRef.current = null;

          if (currentChapterId) {
            // Delete the chapter
            console.log('Danger mode: Executing direct chapter deletion', currentChapterId);
            await chapterOperationsStore.deleteChapter(currentChapterId, true);

            // Turn off danger mode
            editorStateStore.toggleDangerMode();

            // Show notification
            toast.error(t('editor.dangerMode.deletedTitle'), t('editor.dangerMode.deletedMessage'));
          }
        }

        setExtremeModeTimeRemaining(deletionTimeRemaining);
      }, 100);

      countdownIntervalRef.current = intervalId;

      return () => {
        clearInterval(intervalId);
      };
    } else {
      // Reset timer when not in danger idle mode
      setExtremeModeTimeRemaining(10);

      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    }
  }, [
    isDangerMode,
    dangerExtremeMode,
    dangerIsIdle,
    dangerLastTypingTime,
    currentChapterId,
    t,
    chapterOperationsStore,
    editorStateStore,
    extremeModeTimeRemaining,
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
            toast.error(
              t('editor.dangerMode.deletedTitle'),
              t('editor.dangerMode.deletedMessage')
            );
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

  // Make sure to stop the danger sound and clean up timers when danger mode is turned off
  useEffect(() => {
    if (!isDangerMode) {
      stopSound('danger');
      // Clean up all timers when danger mode is turned off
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
      // Reset idle state
      editorStateStore.setDangerIdleState(false);
    }
  }, [isDangerMode, editorStateStore]);

  // Clean up timers and sounds on unmount
  useEffect(() => {
    return () => {
      stopSound('danger');
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }
      if (goalCheckerRef.current) {
        clearInterval(goalCheckerRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  return {
    isDangerMode,
    dangerIsIdle,
    dangerExtremeMode,
    extremeModeTimeRemaining,
    handleDangerModeTyping,
    animations: {
      pulseAnimation,
      bgPulseAnimation,
      extremeBgPulseAnimation,
    },
  };
};
