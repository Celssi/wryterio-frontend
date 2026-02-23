'use client';

import {
  BookMetadata,
  ChapterEditor,
  ChapterMetadata,
  EmptyChapterState,
  EmptyStateContainer,
} from '@/components';
import { IconButton } from '@/components/editor/ui';
import { GradientTitle, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { loggingService } from '@/services';
import { bookOperationsService } from '@/services/bookOperationsService';
import { TranslationFunction } from '@/services/toastService';
import { useBookStateStore, useChapterOperationsStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { Box, Flex, Text } from '@chakra-ui/react';
import { Minimize2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { useEffect } from 'react';

import { BookHeader } from './BookHeader';
import { DangerModeModal } from './DangerModeModal';
import { EditorTabs } from './EditorTabs';
import { ExportModal } from './ExportModal';
import { PomodoroModal } from './PomodoroModal';

export const EditorContent = observer(() => {
  const { t } = useLocalization();
  const editorStateStore = useEditorStateStore();
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const { colors } = useThemeValues();

  // Retrieve data from stores
  const currentBook = bookStateStore.currentBook;
  const openChapters = bookStateStore.openChapters;
  const currentChapter = bookStateStore.currentChapter
    ? bookStateStore.findChapterOrSubchapterById(bookStateStore.currentChapter.id)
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

  // Track editor settings bar usage
  useEffect(() => {
    if (showSettingsBar) {
      loggingService.trackFeatureUsage('editor', 'settings_bar_opened');
    }
  }, [showSettingsBar]);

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
  }, [currentChapter?.id]);

  const handleChapterContentUpdate = (content: string) => {
    if (!currentChapter) return;

    // Get word count before and after the update
    const previousContent = currentChapter.content || '';
    const previousWordCount = countWords(previousContent);
    const newWordCount = countWords(content);
    const wordCountDelta = newWordCount - previousWordCount;

    // Track significant content updates
    if (Math.abs(wordCountDelta) > 10) {
      loggingService.trackFeatureUsage('editor', 'significant_content_update', {
        chapterId: currentChapter.id,
        wordCountDelta,
        newWordCount,
      });
    }

    chapterOperationsStore.updateChapterContent(currentChapter.id, content);
  };

  const handleCreateChapter = async () => {
    if (!currentBook) return;
    const chapterTitle = `${t('editor.newChapter')} ${currentBook.chapters.length ? currentBook.chapters.length + 1 : 1}`;
    await bookOperationsService.addChapterWithToast(chapterTitle, t as TranslationFunction);
    editorStateStore.closeSidebarOnMobile();
  };

  // Render empty state when no book is selected
  if (!currentBook) {
    return (
      <Box position="relative" width="100%" height="100%">
        <Flex direction="column" overflow="hidden" h="100%">
          {/* Book Header */}
          <BookHeader />

          <EmptyStateContainer>
            <Box textAlign="center">
              <Box position="relative" mb={8} width="100%">
                <GradientTitle>{t('editor.noBookSelected')}</GradientTitle>
              </Box>
              <Text fontSize="lg" mb={6} maxW="600px" textAlign="center">
                {t('editor.welcome.description')}
              </Text>
            </Box>
          </EmptyStateContainer>
        </Flex>
      </Box>
    );
  }

  return (
    <Box position="relative" width="100%" height="100%">
      <Flex direction="column" overflow="hidden" h="100%">
        {/* Book Header */}
        <BookHeader bookTitle={currentBook.title} book={currentBook} />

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

            {/* Editor Main Content */}
            <Box flex="1" position="relative" overflowY="auto" id="editor-scroll-container">
              {/* Show Book Metadata if selected */}
              {isBookMetadataVisible && <BookMetadata />}

              {/* Show Chapter Editor if a chapter is selected */}
              {currentChapter && !isBookMetadataVisible && (
                <Flex
                  direction="column"
                  h={isFullscreen ? '100vh' : undefined}
                  minH={isFullscreen ? '100vh' : undefined}
                  position={isFullscreen ? 'fixed' : 'relative'}
                  left={isFullscreen ? 0 : undefined}
                  top={isFullscreen ? 0 : undefined}
                  right={isFullscreen ? 0 : undefined}
                  bottom={isFullscreen ? 0 : undefined}
                  zIndex={isFullscreen ? 1000 : undefined}
                  bg={colors.bgColor}
                >
                  {/* Fullscreen toggle button - only visible in fullscreen */}
                  {isFullscreen && (
                    <Box
                      position="fixed"
                      top={{ base: 4, md: 8 }}
                      right={{ base: 4, md: 8 }}
                      zIndex={10001}
                    >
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
                        aria-label="Exit fullscreen"
                      />
                    </Box>
                  )}

                  {/* Chapter Metadata */}
                  {showSettingsBar && (
                    <ChapterMetadata
                      title={currentChapter.title}
                      description={currentChapter.description}
                      targetWordCount={currentChapter.targetWordCount?.toString() || ''}
                      onTitleChangeAction={title =>
                        chapterOperationsStore.updateChapterTitle(currentChapter.id, title)
                      }
                      onDescriptionChangeAction={description => {
                        if (currentChapter.parentId) {
                          chapterOperationsStore.updateSubchapterDescription(
                            currentChapter.id,
                            description
                          );
                        } else {
                          chapterOperationsStore.updateChapterDescription(
                            currentChapter.id,
                            description
                          );
                        }
                      }}
                      onTargetWordCountChangeAction={wordCount => {
                        if (currentChapter.parentId) {
                          chapterOperationsStore.updateSubchapterTargetWordCount(
                            currentChapter.id,
                            wordCount
                          );
                        } else {
                          chapterOperationsStore.updateChapterTargetWordCount(
                            currentChapter.id,
                            wordCount
                          );
                        }
                      }}
                    />
                  )}

                  {/* Chapter Content */}
                  <ChapterEditor
                    flex="1"
                    p="0"
                    chapterId={currentChapter.id}
                    content={currentChapter.content || ''}
                    targetWordCount={currentChapter.targetWordCount}
                    isFullscreen={isFullscreen}
                    showSettingsBar={showSettingsBar}
                    onContentChange={handleChapterContentUpdate}
                  />
                </Flex>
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
