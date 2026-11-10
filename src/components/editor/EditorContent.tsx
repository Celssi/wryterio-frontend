'use client';

import {
  BookMetadata,
  ChapterEditor,
  ChapterMetadata,
  EmptyChapterState,
  EmptyStateContainer,
} from '@/components';
import { IconButton } from '@/components/editor/ui';
import { useThemeValues } from '@/components/ui';
import { WryterioMark } from '@/components/ui/elements/WryterioMark';
import { useLocalization } from '@/hooks';
import { Chapter } from '@/models';
import { bookOperationsService } from '@/services/bookOperationsService';
import { TranslationFunction } from '@/services/toastService';
import { useBookStateStore, useChapterOperationsStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { Box, Button, Flex, Heading, Skeleton, SkeletonText, Stack, Text } from '@chakra-ui/react';
import { BookOpen, Minimize2, Plus } from 'lucide-react';
import { observer } from 'mobx-react';
import { useEffect } from 'react';

import { BookHeader } from './BookHeader';
import { DangerModeModal } from './DangerModeModal';
import { EditorTabs } from './EditorTabs';
import { ExportModal } from './ExportModal';
import { PomodoroModal } from './PomodoroModal';

const NoBookSelectedState = observer(() => {
  const { t } = useLocalization();
  const bookStateStore = useBookStateStore();
  const editorStateStore = useEditorStateStore();
  const { books, initialized, isLoading } = bookStateStore;

  if (!initialized || isLoading) {
    return (
      <Stack gap={4} p={{ base: 4, md: 8 }} maxW="prose" mx="auto" w="100%" aria-busy="true">
        <span className="sr-only">{t('editor.loadingBooks')}</span>
        <Skeleton height="10" width="60%" borderRadius="control" />
        <SkeletonText noOfLines={6} gap={3} />
      </Stack>
    );
  }

  const handleCreateBook = () => {
    bookOperationsService.createBookWithToast(
      t('editor.placeholders.bookTitle'),
      `${t('editor.newChapter')} 1`,
      t as TranslationFunction
    );
  };

  const hasBooks = books.length > 0;

  return (
    <EmptyStateContainer>
      <Stack align="center" textAlign="center" gap={5} maxW="md" mx="auto" px={4}>
        <WryterioMark size={96} />
        <Heading as="h1" size="2xl" fontFamily="manuscript" color="inkHeading">
          {hasBooks ? t('editor.emptyState.pickTitle') : t('editor.welcome.title')}
        </Heading>
        <Text fontSize="lg" color="inkMuted">
          {hasBooks
            ? t('editor.emptyState.pickDescription', { count: books.length })
            : t('editor.welcome.description')}
        </Text>
        <Flex gap={3} wrap="wrap" justify="center">
          {hasBooks && (
            <Button colorPalette="petrol" onClick={() => editorStateStore.setNavigationOpen(true)}>
              <BookOpen size={18} aria-hidden />
              {t('editor.emptyState.openBooks')}
            </Button>
          )}
          <Button
            colorPalette="petrol"
            variant={hasBooks ? 'outline' : 'solid'}
            onClick={handleCreateBook}
          >
            <Plus size={18} aria-hidden />
            {t('editor.newBook')}
          </Button>
        </Flex>
      </Stack>
    </EmptyStateContainer>
  );
});

function editorSurfaceStyle(isFullscreen: boolean) {
  if (!isFullscreen) {
    return {
      minH: 0,
      h: '100%',
      position: 'relative' as const,
      left: undefined,
      top: undefined,
      right: undefined,
      bottom: undefined,
      zIndex: undefined,
    };
  }

  return {
    minH: '100vh',
    h: '100vh',
    position: 'fixed' as const,
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  };
}

const EditorOpenChapter = observer(
  ({
    chapter,
    isFullscreen,
    showSettingsBar,
  }: {
    chapter: Chapter;
    isFullscreen: boolean;
    showSettingsBar: boolean;
  }) => {
    const { colors } = useThemeValues();
    const { t } = useLocalization();
    const editorStateStore = useEditorStateStore();
    const chapterOperationsStore = useChapterOperationsStore();
    const surface = editorSurfaceStyle(isFullscreen);

    const handleChapterContentUpdate = (content: string) => {
      chapterOperationsStore.updateChapterContent(chapter.id, content);
    };

    return (
      <Flex
        direction="column"
        flex="1"
        minH={surface.minH}
        h={surface.h}
        position={surface.position}
        left={surface.left}
        top={surface.top}
        right={surface.right}
        bottom={surface.bottom}
        zIndex={surface.zIndex}
        bg={colors.bgColor}
      >
        {isFullscreen && (
          <Box position="fixed" top={{ base: 4, md: 8 }} right={{ base: 4, md: 8 }} zIndex={10001}>
            <IconButton
              icon={Minimize2}
              onClick={() => editorStateStore.setFullscreen(false)}
              size="lg"
              bg={colors.subHeaderBg}
              borderColor={colors.borderColor}
              _hover={{
                bg: colors.tabHoverBg,
                transform: 'scale(1.1)',
              }}
              css={{
                '& svg': {
                  width: '24px',
                  height: '24px',
                },
              }}
              aria-label={t('editor.tooltips.exitFullscreen')}
            />
          </Box>
        )}

        {showSettingsBar && (
          <ChapterMetadata
            title={chapter.title}
            description={chapter.description}
            targetWordCount={chapter.targetWordCount?.toString() || ''}
            onTitleChangeAction={title =>
              chapterOperationsStore.updateChapterTitle(chapter.id, title)
            }
            onDescriptionChangeAction={description =>
              chapterOperationsStore.updateChapterDescription(chapter.id, description)
            }
            onTargetWordCountChangeAction={wordCount =>
              chapterOperationsStore.updateChapterTargetWordCount(chapter.id, wordCount)
            }
          />
        )}

        <ChapterEditor
          flex="1"
          p="0"
          chapterId={chapter.id}
          chapterTitle={chapter.title}
          content={chapter.content || ''}
          targetWordCount={chapter.targetWordCount}
          isFullscreen={isFullscreen}
          showSettingsBar={showSettingsBar}
          onContentChange={handleChapterContentUpdate}
        />
      </Flex>
    );
  }
);

export interface EditorContentProps {
  onOpenImport?: () => void;
}

export const EditorContent = observer(({ onOpenImport }: EditorContentProps) => {
  const { t } = useLocalization();
  const editorStateStore = useEditorStateStore();
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();

  // Retrieve data from stores
  const currentBook = bookStateStore.currentBook;
  const openChapters = bookStateStore.openChapters;
  const currentChapter = bookStateStore.currentChapter
    ? bookStateStore.findChapterInCurrentBook(bookStateStore.currentChapter.id)
    : null;

  // Use EditorStateStore for settings bar and fullscreen
  const {
    isFullscreen,
    showSettingsBar,
    isDangerModeModalOpen,
    isPomodoroModalOpen,
    closeDangerModeModal,
    closePomodoroModal,
    isExportModalOpen,
    closeExportModal,
    isBookMetadataVisible,
    setBookMetadataVisible,
  } = editorStateStore;

  // Get current word count for danger mode initialization
  const currentWordCount = currentChapter ? countWords(currentChapter.content || '') : 0;

  // Set book metadata visibility to false when a chapter is selected
  useEffect(() => {
    if (currentChapter) {
      setBookMetadataVisible(false);
    }
  }, [currentChapter, setBookMetadataVisible]);

  // Show book metadata tab by default when there are no open chapters
  useEffect(() => {
    if (currentBook && (!openChapters || openChapters.length === 0 || !currentChapter)) {
      setBookMetadataVisible(true);
    }
  }, [currentBook, openChapters, currentChapter, setBookMetadataVisible]);

  // Handle showing book metadata
  const handleShowBookMetadata = () => {
    setBookMetadataVisible(true);
    // Clear the current chapter selection when showing book metadata
    bookStateStore.clearCurrentChapter();
  };

  // Ensure book metadata isn't visible when a chapter is selected
  useEffect(() => {
    if (currentChapter && isBookMetadataVisible) {
      setBookMetadataVisible(false);
    }
  }, [currentChapter, isBookMetadataVisible, setBookMetadataVisible]);

  // Reset save status when switching chapters
  useEffect(() => {
    if (currentChapter) {
      chapterOperationsStore.resetSaveStatus();
    }
  }, [currentChapter, chapterOperationsStore]);

  const handleCreateChapter = async () => {
    if (!currentBook) return;
    const chapterTitle = `${t('editor.newChapter')} ${currentBook.chapters.length ? currentBook.chapters.length + 1 : 1}`;
    await bookOperationsService.addChapterWithToast(chapterTitle, t as TranslationFunction);
    editorStateStore.closeNavigationPanel();
  };

  // Render empty state when no book is selected
  if (!currentBook) {
    return (
      <Box position="relative" width="100%" height="100%">
        <Flex direction="column" overflow="hidden" h="100%">
          {/* Book Header */}
          <BookHeader onOpenImport={onOpenImport} />

          <NoBookSelectedState />
        </Flex>
      </Box>
    );
  }

  return (
    <Box position="relative" width="100%" height="100%">
      <Flex direction="column" overflow="hidden" h="100%">
        {/* Book Header */}
        <BookHeader bookTitle={currentBook.title} book={currentBook} onOpenImport={onOpenImport} />

        {openChapters.length > 0 || isBookMetadataVisible ? (
          <Flex direction="column" flex="1" w="100%" overflow="hidden">
            {/* Custom Tabs */}
            <EditorTabs
              openChapters={openChapters}
              currentChapter={currentChapter || null}
              onShowBookMetadata={handleShowBookMetadata}
              isBookMetadataVisible={isBookMetadataVisible}
              onHideBookMetadata={() => setBookMetadataVisible(false)}
            />

            {/* Editor Main Content: scroll only inside chapter editor / metadata panes */}
            <Box
              flex="1"
              minH={0}
              position="relative"
              overflow="hidden"
              display="flex"
              flexDirection="column"
              id="editor-scroll-container"
            >
              {/* Show Book Metadata if selected */}
              {isBookMetadataVisible && (
                <Box flex="1" minH={0} minW={0} h="100%" overflowY="auto" overflowX="hidden">
                  <BookMetadata />
                </Box>
              )}

              {currentChapter && !isBookMetadataVisible && (
                <EditorOpenChapter
                  chapter={currentChapter}
                  isFullscreen={isFullscreen}
                  showSettingsBar={showSettingsBar}
                />
              )}

              {/* Show Empty State if there are chapters but none selected */}
              {!currentChapter && !isBookMetadataVisible && (
                <EmptyChapterState onCreateNewChapterAction={handleCreateChapter} />
              )}
            </Box>
          </Flex>
        ) : (
          // Empty state when no chapters exist yet
          <EmptyChapterState onCreateNewChapterAction={handleCreateChapter} />
        )}
      </Flex>

      {/* Danger Mode Modal */}
      <DangerModeModal
        isOpen={isDangerModeModalOpen}
        onClose={() => closeDangerModeModal()}
        currentWordCount={currentWordCount}
      />

      {/* Pomodoro Modal */}
      <PomodoroModal isOpen={isPomodoroModalOpen} onClose={() => closePomodoroModal()} />

      {/* Export Modal */}
      <ExportModal isOpen={isExportModalOpen} onClose={() => closeExportModal()} />
    </Box>
  );
});
