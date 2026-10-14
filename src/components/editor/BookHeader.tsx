'use client';

import { useColorModeHelpers, useDangerMode, WordCountDisplay } from '@/components';
import { EditorNavigationPanelBody } from '@/components/editor/EditorBookNavigation';
import { WryterioMark } from '@/components/ui/elements/WryterioMark';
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
import { ChevronDown, Clock, FileDown, FileUp, Plus, Skull, User } from 'lucide-react';
import { observer } from 'mobx-react';

import { usePomodoro } from './hooks/usePomodoro';
import { SaveStatusIndicator } from './SaveStatusIndicator';
import { IconButton } from './ui/IconButton';

interface BookHeaderProps extends BoxProps {
  bookTitle?: string;
  book?: Book;
  onOpenImport?: () => void;
}

type HeaderColors = ReturnType<typeof useColorModeHelpers>['colors'];

function calculateChapterWordTotal(chapters: Book['chapters'] = []) {
  return chapters.reduce((sum, chapter) => sum + countWords(chapter.content || ''), 0);
}

function dangerButtonState(
  isDangerMode: boolean,
  dangerExtremeMode: boolean,
  dangerIsIdle: boolean,
  extremeModeTimeRemaining: number,
  t: (key: string, values?: Record<string, number>) => string
) {
  if (!isDangerMode) {
    return { label: undefined, pulse: false };
  }

  const pulse = dangerExtremeMode && dangerIsIdle && extremeModeTimeRemaining > 0;
  if (pulse) {
    return {
      label: t('editor.dangerMode.countdownMessage', { seconds: extremeModeTimeRemaining }),
      pulse: true,
    };
  }

  return { label: t('editor.dangerMode.dangerModeActive'), pulse: false };
}

function pomodoroButtonState(
  isPomodoroActive: boolean,
  pomodoroPhase: string | null | undefined,
  label: string | undefined,
  color: string | undefined
) {
  if (!isPomodoroActive || !pomodoroPhase) {
    return { label: undefined, color: undefined };
  }

  return { label, color };
}

function BookHeaderTitleTrigger({
  displayTitle,
  isNavigationOpen,
  colors,
  onClick,
}: {
  displayTitle: string;
  isNavigationOpen: boolean;
  colors: HeaderColors;
  onClick?: () => void;
}) {
  const { t } = useLocalization();

  return (
    <Button
      variant="ghost"
      h="auto"
      py={2}
      px={2}
      flex="1"
      minW={0}
      maxW={{ base: '100%', md: 'min(280px, 40vw)' }}
      justifyContent="flex-start"
      borderRadius="md"
      onClick={onClick}
      aria-expanded={isNavigationOpen}
      aria-label={t('editor.yourBooks')}
      _hover={{ bg: 'transparent' }}
      _active={{ bg: 'transparent' }}
      _expanded={{ bg: 'transparent' }}
    >
      <WryterioMark size={18} color={colors.iconColor} />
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
}

function BookHeaderNav({
  isDesktop,
  displayTitle,
  isNavigationOpen,
  colors,
  setNavigationOpen,
  toggleNavigation,
}: {
  isDesktop: boolean;
  displayTitle: string;
  isNavigationOpen: boolean;
  colors: HeaderColors;
  setNavigationOpen: (open: boolean) => void;
  toggleNavigation: () => void;
}) {
  if (isDesktop) {
    return (
      <Popover.Root
        open={isNavigationOpen}
        onOpenChange={e => setNavigationOpen(!!e.open)}
        positioning={{ placement: 'bottom-start', gutter: 8 }}
      >
        <Popover.Trigger asChild>
          <BookHeaderTitleTrigger
            displayTitle={displayTitle}
            isNavigationOpen={isNavigationOpen}
            colors={colors}
          />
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
    );
  }

  return (
    <BookHeaderTitleTrigger
      displayTitle={displayTitle}
      isNavigationOpen={isNavigationOpen}
      colors={colors}
      onClick={() => toggleNavigation()}
    />
  );
}

function BookHeaderToolbar({
  book,
  hasCurrentChapter,
  totalWordCount,
  isPomodoroActive,
  isDangerMode,
  pomodoroButton,
  dangerButton,
  openExportModal,
  openPomodoroModal,
  openDangerModeModal,
  togglePomodoro,
  toggleDangerMode,
}: {
  book?: Book;
  hasCurrentChapter: boolean;
  totalWordCount: number;
  isPomodoroActive: boolean;
  isDangerMode: boolean;
  pomodoroButton: { label?: string; color?: string };
  dangerButton: { label?: string; pulse: boolean };
  openExportModal: () => void;
  openPomodoroModal: () => void;
  openDangerModeModal: () => void;
  togglePomodoro: () => void;
  toggleDangerMode: (wordCount: number) => void;
}) {
  const { t } = useLocalization();

  return (
    <Flex flexShrink={0}>
      {hasCurrentChapter && (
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

      <IconButton
        icon={User}
        href="/profile"
        aria-label={t('editor.tooltips.profile')}
        title={t('editor.tooltips.profile')}
      />

      {book && (
        <IconButton
          icon={FileDown}
          onClick={() => openExportModal()}
          aria-label={t('editor.tooltips.export')}
          title={t('editor.tooltips.export')}
        />
      )}

      {book && (
        <IconButton
          icon={Clock}
          isActive={isPomodoroActive}
          label={pomodoroButton.label}
          aria-label={t('editor.tooltips.pomodoro')}
          title={t('editor.tooltips.pomodoro')}
          onClick={() => {
            if (isPomodoroActive) {
              togglePomodoro();
            } else {
              openPomodoroModal();
            }
          }}
          bg={pomodoroButton.color}
          borderColor={pomodoroButton.color}
          _hover={{
            bg: pomodoroButton.color,
          }}
        />
      )}

      {book && (
        <IconButton
          icon={Skull}
          isActive={isDangerMode}
          label={dangerButton.label}
          aria-label={t('editor.tooltips.dangerMode')}
          title={t('editor.tooltips.dangerMode')}
          onClick={() => {
            if (isDangerMode) {
              toggleDangerMode(totalWordCount);
            } else {
              openDangerModeModal();
            }
          }}
          bg={isDangerMode ? 'red.500' : undefined}
          borderColor={isDangerMode ? 'red.500' : undefined}
          animation={dangerButton.pulse ? 'pulse' : undefined}
          _hover={{
            bg: isDangerMode ? 'red.600' : undefined,
          }}
        />
      )}
    </Flex>
  );
}

function BookHeaderMobileDrawer({
  isNavigationOpen,
  colors,
  setNavigationOpen,
}: {
  isNavigationOpen: boolean;
  colors: HeaderColors;
  setNavigationOpen: (open: boolean) => void;
}) {
  const { t } = useLocalization();

  return (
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
            <Flex
              flexShrink={0}
              align="center"
              justifyContent="space-between"
              gap={3}
              pt="calc(env(safe-area-inset-top, 0px) + 10px)"
              pb={2}
              px={3}
              minH="48px"
            >
              <Flex align="center" minW={0} flex="1" gap={2}>
                <Drawer.Title
                  as="h2"
                  fontWeight="bold"
                  fontSize="md"
                  color={colors.secondaryAccent}
                  letterSpacing="wide"
                  textTransform="uppercase"
                  flexShrink={0}
                  lineClamp={1}
                  css={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {t('editor.yourBooks')}
                </Drawer.Title>
                <Box flex="1" minW={2} height="1px" bgGradient={colors.accentGradient} />
              </Flex>
              <CloseButton
                size="lg"
                flexShrink={0}
                onClick={() => setNavigationOpen(false)}
                aria-label={t('editor.closeBookList')}
              />
            </Flex>
            <Box flexShrink={0} borderBottomWidth="1px" borderColor={colors.borderColor} w="100%" />
            <Drawer.Body
              flex="1"
              minH={0}
              overflow="hidden"
              p={4}
              borderTopWidth={0}
              display="flex"
              flexDirection="column"
            >
              <EditorNavigationPanelBody
                hideYourBooksHeading
                onAfterBookSelect={() => setNavigationOpen(false)}
              />
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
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
    const totalWordCount = book ? calculateChapterWordTotal(book.chapters) : 0;
    const phaseInfo = isPomodoroActive && pomodoroPhase ? getCurrentPhaseInfo() : null;
    const formattedPomodoroTime =
      phaseInfo && pomodoroPhase ? formatTime(pomodoroTimeRemaining || 0) : undefined;
    const dangerButton = dangerButtonState(
      isDangerMode,
      dangerExtremeMode,
      dangerIsIdle,
      extremeModeTimeRemaining,
      t
    );
    const pomodoroButton = pomodoroButtonState(
      isPomodoroActive,
      pomodoroPhase,
      phaseInfo && formattedPomodoroTime
        ? `${phaseInfo.label} - ${formattedPomodoroTime}`
        : undefined,
      phaseInfo?.color
    );

    const handleCreateBook = () => {
      bookOperationsService.createBookWithToast(
        t('editor.placeholders.bookTitle'),
        `${t('editor.newChapter')} 1`,
        t as TranslationFunction
      );
    };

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
            <BookHeaderNav
              isDesktop={isDesktop}
              displayTitle={displayTitle}
              isNavigationOpen={isNavigationOpen}
              colors={colors}
              setNavigationOpen={setNavigationOpen}
              toggleNavigation={toggleNavigation}
            />

            <IconButton
              icon={Plus}
              onClick={handleCreateBook}
              aria-label={t('editor.tooltips.newBook')}
              title={t('editor.tooltips.newBook')}
            />

            {onOpenImport && (
              <IconButton
                icon={FileUp}
                onClick={onOpenImport}
                aria-label={t('editor.tooltips.import')}
                title={t('editor.tooltips.import')}
              />
            )}
          </Flex>

          <BookHeaderToolbar
            book={book}
            hasCurrentChapter={Boolean(book && bookStateStore.currentChapter)}
            totalWordCount={totalWordCount}
            isPomodoroActive={isPomodoroActive}
            isDangerMode={isDangerMode}
            pomodoroButton={pomodoroButton}
            dangerButton={dangerButton}
            openExportModal={openExportModal}
            openPomodoroModal={openPomodoroModal}
            openDangerModeModal={openDangerModeModal}
            togglePomodoro={togglePomodoro}
            toggleDangerMode={toggleDangerMode}
          />
        </Flex>

        {isDesktop ? null : (
          <BookHeaderMobileDrawer
            isNavigationOpen={isNavigationOpen}
            colors={colors}
            setNavigationOpen={setNavigationOpen}
          />
        )}
      </Box>
    );
  }
);
