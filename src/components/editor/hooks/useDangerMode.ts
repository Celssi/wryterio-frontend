'use client';

import { useEffect, useRef } from 'react';
import { useToast } from '@/hooks/useToast';
import { useEditorStateStore, useBookStore } from '@/stores';
import { keyframes } from '@emotion/react';
import { countWords } from '@/utils/textUtils';

export const useDangerMode = (currentChapterId?: string) => {
  const toast = useToast();
  const bookStore = useBookStore();
  const editorStateStore = useEditorStateStore();
  const { isDangerMode, dangerIsIdle, dangerExtremeMode } = editorStateStore;

  // For tracking idle time in danger mode
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const deleteTimerRef = useRef<NodeJS.Timeout | null>(null);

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
                await bookStore.deleteChapter(currentChapterId);

                // Turn off danger mode
                editorStateStore.toggleDangerMode();

                // Show notification
                toast.error(
                  'Chapter deleted!',
                  'You were idle for too long in extreme danger mode. Your chapter has been deleted.'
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
      // Find the current chapter from the current book's chapters
      const currentChapter = bookStore.currentBook?.chapters.find(
        chapter => chapter.id === currentChapterId
      );
      
      if (!currentChapter) return;

      const checkDangerModeGoal = () => {
        const currentWordCount = countWords(currentChapter.content);
        const goalReached = editorStateStore.checkDangerModeGoalReached(currentWordCount);

        if (goalReached) {
          // Goal has been reached, turn off danger mode
          editorStateStore.toggleDangerMode();

          // Show notification
          toast.success(
            'Goal achieved!',
            'You have successfully completed your danger mode writing goal!'
          );
        }
      };

      // Check every second
      const intervalId = setInterval(checkDangerModeGoal, 1000);

      return () => {
        clearInterval(intervalId);
      };
    }
  }, [isDangerMode, currentChapterId, bookStore, editorStateStore, toast]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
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