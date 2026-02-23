'use client';

import { useColorModeHelpers, useDangerMode, WordCountDisplay } from '@/components';
import { SaveStatusIndicator } from '@/components/editor';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { useBookStateStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex, Heading } from '@chakra-ui/react';
import { BookOpen, Clock, FileDown, FileQuestion, Skull, User } from 'lucide-react';
import { observer } from 'mobx-react';

import { usePomodoro } from './hooks/usePomodoro';
import { IconButton } from './ui';

interface BookHeaderProps extends BoxProps {
  bookTitle?: string;
  book?: Book;
}

export const BookHeader = observer(({ bookTitle, book, ...props }: BookHeaderProps) => {
  const { t } = useLocalization();
  const { colors } = useColorModeHelpers();
  const editorStateStore = useEditorStateStore();
  const bookStateStore = useBookStateStore();
  const {
    dangerExtremeMode,
    dangerIsIdle,
    isDangerMode,
    isPomodoroActive,
    pomodoroTimeRemaining,
    pomodoroPhase,
    toggleDangerMode,
    togglePomodoro,
    openPomodoroModal,
    openDangerModeModal,
    openExportModal,
  } = editorStateStore;
  const currentChapterId = bookStateStore.currentChapter?.id;
  const { extremeModeTimeRemaining } = useDangerMode(currentChapterId);
  const { formatTime, getCurrentPhaseInfo } = usePomodoro();

  const calculateTotalWords = (chapters: Book['chapters'] = []) => {
    let total = 0;

    const countChapterWords = (chapter: any) => {
      // Count words in this chapter
      total += countWords(chapter.content || '');

      // Recursively count words in subchapters
      if (chapter.subchapters && chapter.subchapters.length > 0) {
        chapter.subchapters.forEach(countChapterWords);
      }
    };

    chapters.forEach(countChapterWords);
    return total;
  };

  const totalWordCount = book ? calculateTotalWords(book.chapters) : 0;

  // Determine button label based on danger mode state
  let dangerButtonLabel = undefined;
  if (isDangerMode) {
    if (dangerExtremeMode && dangerIsIdle && extremeModeTimeRemaining > 0) {
      dangerButtonLabel = t('editor.dangerMode.countdownMessage', {
        seconds: extremeModeTimeRemaining,
      });
    } else {
      dangerButtonLabel = t('editor.dangerMode.dangerModeActive');
    }
  }

  // Determine pomodoro button label based on state
  let pomodoroButtonLabel = undefined;
  let phaseColor = undefined;

  if (isPomodoroActive && pomodoroPhase) {
    const formattedTime = formatTime(pomodoroTimeRemaining || 0);
    const phaseInfo = getCurrentPhaseInfo();
    pomodoroButtonLabel = `${phaseInfo.label} - ${formattedTime}`;
    phaseColor = phaseInfo.color;
  }

  return (
    <Box position="relative" width="100%" {...props}>
      <Flex
        align="center"
        flex="1"
        p={{ base: 2, md: 4 }}
        gap={{ base: 2, md: 0 }}
        justifyContent="space-between"
        borderColor={colors.borderColor}
        bg={colors.headerBg}
        direction={{ base: 'column', md: 'row' }}
      >
        {book && (
          <Flex w="full" align="center" gap="2">
            <Box display={{ base: 'none', md: 'visible' }}>
              <BookOpen size={18} color={colors.iconColor} />
            </Box>
            <Heading
              fontSize="lg"
              fontWeight="bold"
              mt="2px"
              ml={{ base: 12, md: 0 }}
              pr={{ base: 4, md: 0 }}
            >
              {bookTitle}
            </Heading>
          </Flex>
        )}

        <Flex>
          {/* Save status indicator */}
          {book && bookStateStore.currentChapter && (
            <Box display={{ base: 'none', md: 'flex' }} alignItems="center" mr={2}>
              <SaveStatusIndicator />
            </Box>
          )}

          {/* Word count display */}
          {book && (
            <WordCountDisplay
              currentWordCount={totalWordCount}
              targetWordCount={book.targetWordCount}
              mx={2}
              display={{ base: 'none', md: 'flex' }}
              justifyContent="center"
            />
          )}

          {/* Profile button */}
          <IconButton icon={User} href="/profile" aria-label="Profile" />

          {/* Guide button */}
          <IconButton icon={FileQuestion} href="/guide" aria-label="Guide" />

          {/* Export button */}
          {book && (
            <IconButton icon={FileDown} onClick={() => openExportModal()} aria-label="Export" />
          )}

          {/* Pomodoro button */}
          {book && (
            <IconButton
              icon={Clock}
              isActive={isPomodoroActive}
              label={pomodoroButtonLabel}
              onClick={() => {
                if (isPomodoroActive) {
                  togglePomodoro();
                } else {
                  openPomodoroModal();
                }
              }}
              bg={isPomodoroActive ? phaseColor : undefined}
              borderColor={isPomodoroActive ? phaseColor : undefined}
              _hover={{
                bg: isPomodoroActive ? phaseColor : undefined,
              }}
            />
          )}

          {/* Danger mode button */}
          {book && (
            <IconButton
              icon={Skull}
              isActive={isDangerMode}
              label={dangerButtonLabel}
              onClick={() => {
                if (isDangerMode) {
                  toggleDangerMode(totalWordCount);
                } else {
                  openDangerModeModal();
                }
              }}
              bg={isDangerMode ? 'red.500' : undefined}
              borderColor={isDangerMode ? 'red.500' : undefined}
              animation={
                isDangerMode && dangerExtremeMode && dangerIsIdle && extremeModeTimeRemaining > 0
                  ? 'pulse'
                  : undefined
              }
              _hover={{
                bg: isDangerMode ? 'red.600' : undefined,
              }}
            />
          )}
        </Flex>
      </Flex>
    </Box>
  );
});
