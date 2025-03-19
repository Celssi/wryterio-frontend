'use client';

import { loggingService } from '@/services';
import { useEffect, useRef } from 'react';
import { countWords } from '@/utils/wordCountUtils';

interface EditSessionTracking {
  handleEditorChange: (newContent: string) => void;
}

export const useEditSessionTracking = (
  chapterId: string,
  content: string,
  onContentChange: (content: string, chapterId: string) => void
): EditSessionTracking => {
  // For tracking editing session time
  const editSessionStartRef = useRef<number>(Date.now());
  const lastEditTimeRef = useRef<number>(Date.now());
  const editCountRef = useRef<number>(0);
  const initialWordCountRef = useRef<number>(countWords(content));
  
  // Initialize edit session when component mounts
  useEffect(() => {
    editSessionStartRef.current = Date.now();
    initialWordCountRef.current = countWords(content);
    
    loggingService.trackFeatureUsage('editor', 'edit_session_started', {
      chapterId,
      initialWordCount: initialWordCountRef.current,
      isSubchapter: chapterId.includes('subchapter_') // Basic check - this may need adjustment
    });
    
    // Track session metrics when component unmounts
    return () => {
      const sessionDuration = Date.now() - editSessionStartRef.current;
      // Only log sessions longer than 5 seconds
      if (sessionDuration > 5000) {
        const finalWordCount = countWords(content);
        const wordCountChange = finalWordCount - initialWordCountRef.current;
        
        loggingService.trackFeatureUsage('editor', 'edit_session_ended', {
          chapterId,
          sessionDurationMs: sessionDuration,
          editCount: editCountRef.current,
          wordCountChange,
          finalWordCount
        });
      }
    };
  }, [chapterId, content]);

  // Handle typing in the editor
  const handleEditorChange = (newContent: string) => {
    const now = Date.now();
    const timeSinceLastEdit = now - lastEditTimeRef.current;
    lastEditTimeRef.current = now;
    editCountRef.current += 1;
    
    // Track edit patterns - only log every 20th edit to avoid excessive logging
    if (editCountRef.current % 20 === 0) {
      const currentWordCount = countWords(newContent);
      const sessionDuration = now - editSessionStartRef.current;
      
      loggingService.trackFeatureUsage('editor', 'edit_progress', {
        chapterId,
        editCount: editCountRef.current,
        sessionDurationMs: sessionDuration,
        currentWordCount,
        wordCountDelta: currentWordCount - initialWordCountRef.current,
        timeSinceLastEditMs: timeSinceLastEdit
      });
    }
    
    onContentChange(newContent, chapterId);
  };

  return { handleEditorChange };
}; 