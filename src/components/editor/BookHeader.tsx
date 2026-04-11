'use client';

import { useColorModeHelpers, useDangerMode, WordCountDisplay } from '@/components';
import { EditorNavigationPanelBody } from '@/components/editor/EditorBookNavigation';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { bookOperationsService } from '@/services/bookOperationsService';
import { TranslationFunction } from '@/services/toastService';
import { useBookStateStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import {
  Box,
  BoxProps,
  Button,
  CloseButton,
  Drawer,
  Flex,
  Popover,
  Portal,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react';
import {
  BookOpen,
  ChevronDown,
  Clock,
  FileDown,
  FileUp,
  Menu,
  Plus,
  Skull,
  User,
} from 'lucide-react';
import { observer } from 'mobx-react';

import { usePomodoro } from './hooks/usePomodoro';
import { SaveStatusIndicator } from './SaveStatusIndicator';
import { IconButton } from './ui';

interface BookHeaderProps extends BoxProps {
  bookTitle?: string;
  book?: Book;
  onOpenImport?: () => void;
}

export const BookHeader = observer(
  ({ bookTitle, book, onOpenImport, ...props }: BookHeaderProps) => {
    const { t } = useLocalization();
    const { colors } = useColorModeHelpers();
    const editorStateStore = useEditorStateStore();
    const bookStateStore = useBookStateStore();
    const isDesktop = useBreakpointValue({ base: false, md: true }) ?? false;
    const {
      dangerExtremeMode,
      dangerIsIdle,
      isDangerMode,
      isNavigationOpen,
      isPomodoroActive,
      pomodoroTimeRemaining,
      pomodoroPhase,
      toggleDangerMode,
      toggleNavigation,
      togglePomodoro,
      openPomodoroModal,
      openDangerModeModal,
      openExportModal,
      setNavigationOpen,
    } = editorStateStore;
    const currentChapterId = bookStateStore.currentChapter?.id;
    const { extremeModeTimeRemaining } = useDangerMode(currentChapterId);
    const { formatTime, getCurrentPhaseInfo } = usePomodoro();

    const displayTitle = bookTitle || t('editor.yourBooks');

    const calculateTotalWords = (chapters: Book['chapters'] = []) =>
      chapters.reduce((sum, ch) => sum + countWords(ch.content || ''), 0);

    const totalWordCount = book ? calculateTotalWords(book.chapters) : 0;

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

    let pomodoroButtonLabel = undefined;
    let phaseColor = undefined;

    if (isPomodoroActive && pomodoroPhase) {
      const formattedTime = formatTime(pomodoroTimeRemaining || 0);
      const phaseInfo = getCurrentPhaseInfo();
      pomodoroButtonLabel = `${phaseInfo.label} - ${formattedTime}`;
      phaseColor = phaseInfo.color;
    }

    const handleCreateBook = () => {
      bookOperationsService.createBookWithToast(
        t('editor.placeholders.bookTitle'),
        `${t('editor.newChapter')} 1`,
        t as TranslationFunction
      );
    };

    const navTitleControl = isDesktop ? (
      <Popover.Root
        open={isNavigationOpen}
        onOpenChange={e => setNavigationOpen(!!e.open)}
        positioning={{ placement: 'bottom-start', gutter: 8 }}
      >
        <Popover.Trigger asChild>
          <Button
            variant="ghost"
            h="auto"
            py={2}
            px={2}
            maxW={{ base: '100%', md: 'min(280px, 40vw)' }}
            flex="1"
            minW={0}
            justifyContent="flex-start"
            borderRadius="md"
            aria-expanded={isNavigationOpen}
            aria-label={t('editor.yourBooks')}
            _hover={{ bg: 'transparent' }}
            _active={{ bg: 'transparent' }}
            _expanded={{ bg: 'transparent' }}
          >
            <BookOpen size={18} color={colors.iconColor} style={{ flexShrink: 0 }} />
            <Text
              as="span"
              fontWeight="bold"
              fontSize="lg"
              ml={2}
              overflow="hidden"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              textAlign="left"
              color={colors.textColor}
            >
              {displayTitle}
            </Text>
            <ChevronDown
              size={18}
              color={colors.iconColor}
              style={{ flexShrink: 0, marginLeft: 4 }}
            />
          </Button>
        </Popover.Trigger>
        <Portal>
          <Popover.Positioner>
            <Popover.Content
              w="min(400px, calc(100vw - 2rem))"
              maxW="400px"
              p={4}
              bg={colors.sidebarBg}
              borderWidth="1px"
              borderColor={colors.borderColor}
              boxShadow="lg"
              borderRadius="lg"
            >
              <EditorNavigationPanelBody />
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    ) : (
      <Button
        variant="ghost"
        h="auto"
        py={2}
        px={2}
        flex="1"
        minW={0}
        maxW="100%"
        justifyContent="flex-start"
        borderRadius="md"
        onClick={() => toggleNavigation()}
        aria-expanded={isNavigationOpen}
        aria-label={t('editor.yourBooks')}
        _hover={{ bg: 'transparent' }}
        _active={{ bg: 'transparent' }}
        _expanded={{ bg: 'transparent' }}
      >
        <BookOpen size={18} color={colors.iconColor} style={{ flexShrink: 0 }} />
        <Text
          as="span"
          fontWeight="bold"
          fontSize="lg"
          ml={2}
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          textAlign="left"
          color={colors.textColor}
        >
          {displayTitle}
        </Text>
        <ChevronDown size={18} color={colors.iconColor} style={{ flexShrink: 0, marginLeft: 4 }} />
      </Button>
    );

    return (
      <Box position="relative" width="100%" {...props}>
        <Flex
          align="center"
          flex="1"
          p={{ base: 2, md: 4 }}
          gap={{ base: 2, md: 3 }}
          justifyContent="space-between"
          borderColor={colors.borderColor}
          bg={colors.headerBg}
          direction={{ base: 'column', md: 'row' }}
        >
          <Flex w="full" align="center" gap={2} minW={0} flexWrap={{ base: 'wrap', md: 'nowrap' }}>
            <Button
              display={{ base: 'inline-flex', md: 'none' }}
              variant="ghost"
              size="sm"
              p={2}
              aria-label={t('editor.books')}
              onClick={() => toggleNavigation()}
            >
              <Menu size={24} color={colors.iconColor} />
            </Button>

            {navTitleControl}

            <IconButton
              icon={Plus}
              onClick={handleCreateBook}
              aria-label={t('editor.newBook')}
              title={t('editor.newBook')}
            />

            {onOpenImport && (
              <IconButton
                icon={FileUp}
                onClick={onOpenImport}
                aria-label={t('editor.import.button')}
                title={t('editor.import.button')}
              />
            )}
          </Flex>

          <Flex flexShrink={0}>
            {book && bookStateStore.currentChapter && (
              <Box display={{ base: 'none', md: 'flex' }} alignItems="center" mr={2}>
                <SaveStatusIndicator />
              </Box>
            )}

            {book && (
              <WordCountDisplay
                currentWordCount={totalWordCount}
                targetWordCount={book.targetWordCount}
                mx={2}
                display={{ base: 'none', md: 'flex' }}
                justifyContent="center"
              />
            )}

            <IconButton icon={User} href="/profile" aria-label="Profile" />

            {book && (
              <IconButton icon={FileDown} onClick={() => openExportModal()} aria-label="Export" />
            )}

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

        {!isDesktop && (
          <Drawer.Root
            open={isNavigationOpen}
            onOpenChange={e => setNavigationOpen(!!e.open)}
            placement="start"
          >
            <Portal>
              <Drawer.Backdrop bg="blackAlpha.600" />
              <Drawer.Positioner>
                <Drawer.Content
                  maxW="400px"
                  w="100%"
                  h="100dvh"
                  bg={colors.sidebarBg}
                  borderRightWidth="1px"
                  borderColor={colors.borderColor}
                  display="flex"
                  flexDirection="column"
                >
                  <Drawer.Header
                    borderBottomWidth="1px"
                    borderColor={colors.borderColor}
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                    py={3}
                  >
                    <Drawer.Title fontWeight="bold" fontSize="md">
                      {t('editor.yourBooks')}
                    </Drawer.Title>
                    <Drawer.CloseTrigger asChild>
                      <CloseButton size="sm" />
                    </Drawer.CloseTrigger>
                  </Drawer.Header>
                  <Drawer.Body flex="1" overflow="hidden" p={4}>
                    <EditorNavigationPanelBody />
                  </Drawer.Body>
                </Drawer.Content>
              </Drawer.Positioner>
            </Portal>
          </Drawer.Root>
        )}
      </Box>
    );
  }
);
