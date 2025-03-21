'use client';

import { useColorModeHelpers, useDangerMode, WordCountDisplay } from '@/components';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { useBookStateStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex, Input } from '@chakra-ui/react';
import { BookOpen, Clock, FileQuestion, Skull, User } from 'lucide-react';
import { observer } from 'mobx-react';

import { IconButton } from './ui';

interface BookHeaderProps extends BoxProps {
  bookTitle: string;
  isDangerMode: boolean;
  isPomodoroActive?: boolean;
  book: Book;
  onBookTitleChange: (title: string) => Promise<void>;
  onToggleDangerMode: () => void;
  onTogglePomodoro?: () => void;
  pomodoroTimeRemaining?: number;
  pomodoroPhase?: 'work' | 'shortBreak' | 'longBreak';
  formatTime?: (seconds: number) => string;
  getCurrentPhaseInfo?: () => { label: string; color: string };
}

export const BookHeader = observer(
  ({
    bookTitle,
    isDangerMode,
    isPomodoroActive = false,
    book,
    onBookTitleChange,
    onToggleDangerMode,
    onTogglePomodoro,
    pomodoroTimeRemaining,
    pomodoroPhase,
    formatTime,
    getCurrentPhaseInfo,
    ...props
  }: BookHeaderProps) => {
    const { t } = useLocalization();
    const { colors } = useColorModeHelpers();
    const editorStateStore = useEditorStateStore();
    const bookStateStore = useBookStateStore();
    const { dangerExtremeMode, dangerIsIdle } = editorStateStore;
    const currentChapterId = bookStateStore.currentChapter?.id;
    const { extremeModeTimeRemaining } = useDangerMode(currentChapterId);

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

    if (isPomodoroActive && pomodoroPhase && formatTime && getCurrentPhaseInfo) {
      const formattedTime = formatTime(pomodoroTimeRemaining || 0);
      const phaseInfo = getCurrentPhaseInfo();
      pomodoroButtonLabel = `${phaseInfo.label} - ${formattedTime}`;
      phaseColor = phaseInfo.color;
    }

    const totalWordCount =
      book.chapters?.reduce((total, chapter) => total + countWords(chapter.content || ''), 0) || 0;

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
          flexDirection={{ base: 'column', md: 'row' }}
        >
          <Flex w="full">
            <Box
              display="inline-flex"
              alignItems="center"
              p={2}
              visibility={{ base: 'hidden', md: 'visible' }}
            >
              <BookOpen size={18} color={colors.iconColor} />
            </Box>
            <Input
              value={bookTitle}
              onChange={e => onBookTitleChange(e.target.value)}
              fontWeight="bold"
              fontSize="lg"
              placeholder={t('editor.placeholders.bookTitle')}
              bg={colors.inputBg}
              p={{ base: 1.5, md: 2.5 }}
              pl={{ base: 1, md: 3 }}
              border="1px"
              borderColor={colors.inputBorderColor}
              boxShadow={colors.inputBoxShadow}
              _hover={{ bg: colors.textareaHoverBg }}
              _focus={{
                boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                bg: colors.textareaHoverBg,
                borderColor: colors.inputFocusBorderColor,
                outline: 'none',
              }}
              _placeholder={{
                color: colors.inputPlaceholderColor,
                opacity: 0.8,
              }}
              borderRadius="md"
              color={colors.headingColor}
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              w="full"
              mr={2}
              ml={{ base: 2, md: 0 }}
            />
          </Flex>

          <Flex>
            {/* Word count display - now using our reusable component */}
            {book && (
              <WordCountDisplay
                currentWordCount={totalWordCount}
                targetWordCount={book.targetWordCount}
                mx={2}
                display={{ base: 'none', md: 'flex' }}
              />
            )}

            {/* Profile button */}
            <IconButton icon={User} href="/profile" aria-label="Profile" />

            {/* Guide button */}
            <IconButton icon={FileQuestion} href="/guide" aria-label="Guide" />

            {/* Pomodoro button */}
            {onTogglePomodoro && (
              <IconButton
                icon={Clock}
                isActive={isPomodoroActive}
                label={pomodoroButtonLabel}
                onClick={onTogglePomodoro}
                bg={isPomodoroActive ? phaseColor : undefined}
                borderColor={isPomodoroActive ? phaseColor : undefined}
                _hover={{
                  bg: isPomodoroActive ? phaseColor : undefined,
                }}
              />
            )}

            {/* Danger mode button */}
            <IconButton
              icon={Skull}
              isActive={isDangerMode}
              label={dangerButtonLabel}
              onClick={onToggleDangerMode}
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
          </Flex>
        </Flex>
      </Box>
    );
  }
);
