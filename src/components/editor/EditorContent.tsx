'use client';

import {
  BookMetadata,
  ChapterEditor,
  ChapterMetadata,
  EditorControls,
  EmptyChapterState,
  EmptyStateContainer,
} from '@/components';
import { GradientTitle, useColorMode } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { loggingService } from '@/services';
import {
  useBookOperationsStore,
  useBookStateStore,
  useChapterOperationsStore,
  useEditorStateStore,
} from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Button as ChakraButton, Flex, Input, Text } from '@chakra-ui/react';
import { Minimize2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { MouseEvent as ReactMouseEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { BookHeader } from './BookHeader';
import { DangerModeModal } from './DangerModeModal';
import { EditorTabs } from './EditorTabs';

interface EditorContentProps extends BoxProps {
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

export const EditorContent = observer(({ onFullscreenChange, ...props }: EditorContentProps) => {
  const bookStateStore = useBookStateStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const editorStateStore = useEditorStateStore();
  const bookOperationsStore = useBookOperationsStore();
  const { currentBook, currentChapter, openChapters } = bookStateStore;

  const toast = useToast();
  const { t } = useLocalization();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Use EditorStateStore for settings bar and fullscreen
  const { isFullscreen, showSettingsBar, isDangerMode } = editorStateStore;

  // For danger mode modal
  const [isDangerModeModalOpen, setIsDangerModeModalOpen] = useState(false);
  // Track if book metadata tab is visible
  const [isBookMetadataVisible, setIsBookMetadataVisible] = useState(false);

  // Get the edit bar mount from the store
  useEffect(() => {
    editorStateStore.setEditBarMount();
  }, [showSettingsBar, editorStateStore]);

  // Set book metadata visibility to false when a chapter is selected
  useEffect(() => {
    if (currentChapter) {
      setIsBookMetadataVisible(false);
    }
  }, [currentChapter]);

  // Show book metadata tab by default when there are no open chapters
  useEffect(() => {
    if (currentBook && (!openChapters || openChapters.length === 0 || !currentChapter)) {
      setIsBookMetadataVisible(true);
    }
  }, [currentBook, openChapters, currentChapter]);

  // Get the mount element from the store
  const editBarMount = editorStateStore.getEditBarMount();

  // Toggle fullscreen function
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    editorStateStore.setFullscreen(newFullscreenState);

    // Log the fullscreen toggle action
    loggingService.trackFeatureUsage(
      'editor',
      newFullscreenState ? 'fullscreen_enabled' : 'fullscreen_disabled'
    );

    // Notify parent component about fullscreen state change
    if (onFullscreenChange) {
      onFullscreenChange(newFullscreenState);
    }
  };

  // Track editor settings bar usage
  useEffect(() => {
    if (showSettingsBar) {
      loggingService.trackFeatureUsage('editor', 'settings_bar_opened');
    }
  }, [showSettingsBar]);

  // Handler functions for book management
  const handleBookTitleUpdate = async (title: string) => {
    await bookOperationsStore.updateBookTitle(title);
  };

  const handleBookAuthorUpdate = async (author: string) => {
    if (currentBook) {
      await bookOperationsStore.updateBookAuthor(author);
    }
  };

  const handleBookDescriptionUpdate = async (description: string) => {
    if (currentBook) {
      await bookOperationsStore.updateBookDescription(description);
    }
  };

  const handleBookTargetWordCountUpdate = async (targetWordCount: string) => {
    if (currentBook) {
      await bookOperationsStore.updateBookTargetWordCount(targetWordCount);
    }
  };

  // Handle showing book metadata
  const handleShowBookMetadata = () => {
    setIsBookMetadataVisible(true);
    // Clear the current chapter selection when showing book metadata
    bookStateStore.clearCurrentChapter();
  };

  // Handle clicking on a chapter tab
  const handleTabChange = (chapterId: string) => {
    setIsBookMetadataVisible(false);
    bookStateStore.selectChapter(chapterId);
  };

  // Handler functions for book and chapter management
  const handleChapterTitleUpdate = async (title: string) => {
    if (currentChapter) {
      await chapterOperationsStore.updateChapterTitle(currentChapter.id, title);
    }
  };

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

  const handleChapterTargetWordCountUpdate = async (targetWordCount: string) => {
    if (currentChapter) {
      if (currentChapter.parentId) {
        // It's a subchapter, use the subchapter-specific method
        await chapterOperationsStore.updateSubchapterTargetWordCount(
          currentChapter.id,
          targetWordCount
        );
      } else {
        // It's a main chapter
        await chapterOperationsStore.updateChapterTargetWordCount(
          currentChapter.id,
          targetWordCount
        );
      }
    }
  };

  const createNewChapter = async () => {
    await chapterOperationsStore.addChapter(
      `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`
    );

    const toastData = t.raw('editor.toasts.chapterCreated') as { title: string; message: string };
    toast.success(toastData.title, toastData.message);
  };

  const handleCloseTab = async (e: ReactMouseEvent, chapterId: string) => {
    e.stopPropagation(); // Prevent tab selection when clicking the close button
    await bookStateStore.closeChapter(chapterId);

    // Show book metadata if all tabs are closed
    if (openChapters.length <= 1) {
      setIsBookMetadataVisible(true);
    }
  };

  // Toggle danger mode modal
  const toggleDangerModeModal = () => {
    if (isDangerMode) {
      // If already in danger mode, turn it off
      editorStateStore.toggleDangerMode();
    } else {
      // Open modal to configure danger mode
      setIsDangerModeModalOpen(true);
    }
  };

  // Render empty state when no book is selected
  if (!currentBook) {
    return (
      <EmptyStateContainer {...props}>
        <Box textAlign="center">
          <Box position="relative" mb={8} width="100%">
            <GradientTitle>{t('editor.noBookSelected')}</GradientTitle>
          </Box>
          <Text fontSize="lg" mb={6} maxW="600px" textAlign="center">
            {t('editor.welcome.description')}
          </Text>
        </Box>
      </EmptyStateContainer>
    );
  }

  return (
    <Box position="relative" width="100%" height="100%" {...props}>
      <Flex direction="column" overflow="hidden" h="100%">
        {/* Book Header */}
        <BookHeader
          bookTitle={currentBook.title}
          book={currentBook}
          isDangerMode={isDangerMode}
          onBookTitleChange={handleBookTitleUpdate}
          onToggleDangerMode={toggleDangerModeModal}
        />

        {openChapters.length > 0 || isBookMetadataVisible ? (
          <Flex direction="column" h="100%" w="100%">
            {/* Custom Tabs */}
            <EditorTabs
              openChapters={openChapters}
              currentChapter={currentChapter}
              onTabChange={handleTabChange}
              onCloseTab={handleCloseTab}
              onChapterTitleUpdate={handleChapterTitleUpdate}
              showSettingsBar={showSettingsBar}
              setShowSettingsBar={editorStateStore.toggleSettingsBar}
              isFullscreen={isFullscreen}
              onFullscreenToggle={toggleFullscreen}
              onShowBookMetadata={handleShowBookMetadata}
              isBookMetadataVisible={isBookMetadataVisible}
            />

            {/* Tab content */}
            <Flex flex={1} direction="column" overflow="hidden">
              {/* Book Metadata Tab Content */}
              {isBookMetadataVisible && currentBook && (
                <Box h="100%" p={0} display="flex" flexDirection="column" flex={1}>
                  <BookMetadata
                    title={currentBook.title}
                    author={currentBook.author || ''}
                    description={currentBook.description || ''}
                    targetWordCount={currentBook.targetWordCount || ''}
                    book={currentBook}
                    onTitleChange={handleBookTitleUpdate}
                    onAuthorChange={handleBookAuthorUpdate}
                    onDescriptionChange={handleBookDescriptionUpdate}
                    onTargetWordCountChange={handleBookTargetWordCountUpdate}
                  />
                </Box>
              )}

              {/* Chapter Tabs Content */}
              {openChapters.map(chapter => (
                <Box
                  key={chapter.id}
                  h="100%"
                  p={0}
                  display={
                    currentChapter?.id === chapter.id && !isBookMetadataVisible ? 'flex' : 'none'
                  }
                  flexDirection="column"
                  flex={1}
                >
                  {/* Render chapter metadata in settings bar when settings bar is open */}
                  {showSettingsBar && currentChapter?.id === chapter.id ? (
                    <Box id="chapter-title-placeholder" />
                  ) : (
                    <ChapterMetadata
                      title={chapter.title}
                      targetWordCount={chapter.targetWordCount}
                      onTitleChange={title => handleChapterTitleUpdate(title)}
                      onTargetWordCountChange={count => handleChapterTargetWordCountUpdate(count)}
                    />
                  )}

                  {/* Portal for chapter title input in settings bar */}
                  {editBarMount &&
                    currentChapter?.id === chapter.id &&
                    createPortal(
                      <Input
                        value={chapter.title}
                        onChange={e => handleChapterTitleUpdate(e.target.value)}
                        placeholder={t('editor.placeholders.chapterTitle')}
                        fontWeight="semibold"
                        fontSize="md"
                        flex="1"
                        maxWidth="500px"
                        p={{ base: 1, md: 2 }}
                        pl={{ base: 1.5, md: 3 }}
                        border="1px"
                        borderColor="inputBorderColor"
                        boxShadow="0 0 0 1px rgba(79, 209, 197, 0.15)"
                        _hover={{ bg: 'textareaHoverBg' }}
                        _focus={{
                          boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
                          bg: 'textareaHoverBg',
                          borderColor: 'inputFocusBorderColor',
                          outline: 'none',
                        }}
                        _placeholder={{
                          color: 'gray.500',
                          opacity: 0.8,
                        }}
                        borderRadius="md"
                        color="headingColor"
                        textOverflow="ellipsis"
                        whiteSpace="nowrap"
                      />,
                      editBarMount
                    )}

                  {/* Floating fullscreen controls when in fullscreen mode */}
                  {isFullscreen && (
                    <Box position="fixed" top={2} right={4} zIndex={1500} p={2}>
                      <ChakraButton
                        aria-label="Exit fullscreen"
                        size="sm"
                        variant="ghost"
                        onClick={toggleFullscreen}
                        borderRadius="full"
                        p={2}
                        _hover={{
                          bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        }}
                      >
                        <Minimize2 size={16} />
                      </ChakraButton>
                    </Box>
                  )}

                  {/* Render the chapter editor component */}
                  <ChapterEditor
                    chapterId={chapter.id}
                    content={chapter.content}
                    targetWordCount={chapter.targetWordCount}
                    isFullscreen={isFullscreen}
                    onContentChange={handleChapterContentUpdate}
                    display={currentChapter?.id === chapter.id ? 'flex' : 'none'}
                  />
                </Box>
              ))}
            </Flex>
          </Flex>
        ) : (
          <EmptyChapterState onCreateNewChapter={createNewChapter} />
        )}
      </Flex>

      {/* Use EditorControls for fullscreen controls */}
      <EditorControls isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} />

      {/* Danger Mode Modal */}
      <DangerModeModal
        isOpen={isDangerModeModalOpen}
        onClose={() => setIsDangerModeModalOpen(false)}
        currentWordCount={currentChapter ? countWords(currentChapter.content) : 0}
      />
    </Box>
  );
});
