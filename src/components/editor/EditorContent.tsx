'use client';

import {
  BookMetadata,
  ChapterEditor,
  ChapterMetadata,
  EmptyChapterState,
  EmptyStateContainer,
} from '@/components';
import { GradientTitle, useThemeValues } from '@/components/ui';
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
import { Box, BoxProps, Flex, Text } from '@chakra-ui/react';
import { observer } from 'mobx-react';
import { MouseEvent as ReactMouseEvent, useEffect, useState } from 'react';

import { BookHeader } from './BookHeader';
import { DangerModeModal } from './DangerModeModal';
import { EditorTabs } from './EditorTabs';
import { usePomodoro } from './hooks/usePomodoro';
import { PomodoroModal } from './PomodoroModal';

interface EditorContentProps extends BoxProps {
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

export const EditorContent = observer(({ onFullscreenChange, ...props }: EditorContentProps) => {
  const { t } = useLocalization();
  const toast = useToast();
  const editorStateStore = useEditorStateStore();
  const bookStateStore = useBookStateStore();
  const bookOperationsStore = useBookOperationsStore();
  const chapterOperationsStore = useChapterOperationsStore();
  const { colors } = useThemeValues();

  // Retrieve data from stores
  const currentBook = bookStateStore.currentBook;
  const openChapters = bookStateStore.openChapters;
  const currentChapter = currentBook?.chapters.find(
    chapter => chapter.id === bookStateStore.currentChapter?.id
  );

  // Use EditorStateStore for settings bar and fullscreen
  const { isFullscreen, showSettingsBar, isDangerMode, isPomodoroActive } = editorStateStore;

  // For danger mode modal
  const [isDangerModeModalOpen, setIsDangerModeModalOpen] = useState(false);
  // Track if book metadata tab is visible
  const [isBookMetadataVisible, setIsBookMetadataVisible] = useState(false);
  const [isPomodoroModalOpen, setIsPomodoroModalOpen] = useState(false);

  // Get current word count for danger mode initialization
  const currentWordCount = currentChapter ? countWords(currentChapter.content || '') : 0;

  // Hooks
  const { formatTime, getCurrentPhaseInfo } = usePomodoro();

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

  // Toggle pomodoro modal
  const togglePomodoroModal = () => {
    if (isPomodoroActive) {
      // If already in pomodoro mode, turn it off
      editorStateStore.togglePomodoro();
    } else {
      // Open modal to configure pomodoro
      setIsPomodoroModalOpen(true);
    }
  };

  // Create new chapter handler
  const handleCreateChapter = async () => {
    await chapterOperationsStore.addChapter(
      `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`
    );
    const toastData = t.raw('editor.toasts.chapterCreated') as { title: string; message: string };
    toast.success(toastData.title, toastData.message);
  };

  // Safe wrapper functions for note operations
  const handleAddNote = (note: { content: string }) => {
    try {
      // Implement addNote functionality inline if the store method is not available
      if (typeof bookOperationsStore.addNote !== 'function') {
        if (!currentBook) return;

        const noteObject = {
          id: crypto.randomUUID(),
          content: note.content,
          createdAt: new Date(),
        };

        const updatedBook = {
          ...currentBook,
          notes: [...(currentBook.notes || []), noteObject],
        };

        bookStateStore.updateBookInState(updatedBook);
        bookStateStore.currentBook = updatedBook;
        bookOperationsStore.saveToStorage();
      } else {
        bookOperationsStore.addNote(note.content);
      }
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  const handleUpdateNote = (id: string, content: string) => {
    try {
      // Implement updateNote functionality inline if the store method is not available
      if (typeof bookOperationsStore.updateNote !== 'function') {
        if (!currentBook || !currentBook.notes) return;

        const noteIndex = currentBook.notes.findIndex(note => note.id === id);
        if (noteIndex === -1) return;

        const updatedNotes = [...currentBook.notes];
        updatedNotes[noteIndex] = {
          ...updatedNotes[noteIndex],
          content,
        };

        const updatedBook = {
          ...currentBook,
          notes: updatedNotes,
        };

        bookStateStore.updateBookInState(updatedBook);
        bookStateStore.currentBook = updatedBook;
        bookOperationsStore.saveToStorage();
      } else {
        bookOperationsStore.updateNote(id, content);
      }
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const handleDeleteNote = (id: string) => {
    try {
      // Implement deleteNote functionality inline if the store method is not available
      if (typeof bookOperationsStore.deleteNote !== 'function') {
        if (!currentBook || !currentBook.notes) return;

        const updatedNotes = currentBook.notes.filter(note => note.id !== id);

        const updatedBook = {
          ...currentBook,
          notes: updatedNotes,
        };

        bookStateStore.updateBookInState(updatedBook);
        bookStateStore.currentBook = updatedBook;
        bookOperationsStore.saveToStorage();
      } else {
        bookOperationsStore.deleteNote(id);
      }
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  // Safe wrapper functions for story element operations
  const handleAddStoryElement = (element: { name: string; description: string; type: string }) => {
    try {
      // Implement addStoryElement functionality inline if the store method is not available
      if (typeof bookOperationsStore.addStoryElement !== 'function') {
        if (!currentBook) return;

        const storyElement = {
          id: crypto.randomUUID(),
          name: element.name,
          description: element.description,
          type: element.type as 'character' | 'place' | 'item',
        };

        const updatedBook = {
          ...currentBook,
          storyElements: [...(currentBook.storyElements || []), storyElement],
        };

        bookStateStore.updateBookInState(updatedBook);
        bookStateStore.currentBook = updatedBook;
        bookOperationsStore.saveToStorage();
      } else {
        bookOperationsStore.addStoryElement(element);
      }
    } catch (error) {
      console.error('Error adding story element:', error);
    }
  };

  const handleUpdateStoryElement = (
    id: string,
    element: { name: string; description: string; type: string }
  ) => {
    try {
      // Implement updateStoryElement functionality inline if the store method is not available
      if (typeof bookOperationsStore.updateStoryElement !== 'function') {
        if (!currentBook || !currentBook.storyElements) return;

        const elementIndex = currentBook.storyElements.findIndex(e => e.id === id);
        if (elementIndex === -1) return;

        const updatedElements = [...currentBook.storyElements];
        updatedElements[elementIndex] = {
          ...updatedElements[elementIndex],
          name: element.name,
          description: element.description,
          type: element.type as 'character' | 'place' | 'item',
        };

        const updatedBook = {
          ...currentBook,
          storyElements: updatedElements,
        };

        bookStateStore.updateBookInState(updatedBook);
        bookStateStore.currentBook = updatedBook;
        bookOperationsStore.saveToStorage();
      } else {
        bookOperationsStore.updateStoryElement(id, element);
      }
    } catch (error) {
      console.error('Error updating story element:', error);
    }
  };

  const handleDeleteStoryElement = (id: string) => {
    try {
      // Implement deleteStoryElement functionality inline if the store method is not available
      if (typeof bookOperationsStore.deleteStoryElement !== 'function') {
        if (!currentBook || !currentBook.storyElements) return;

        const updatedElements = currentBook.storyElements.filter(element => element.id !== id);

        const updatedBook = {
          ...currentBook,
          storyElements: updatedElements,
        };

        bookStateStore.updateBookInState(updatedBook);
        bookStateStore.currentBook = updatedBook;
        bookOperationsStore.saveToStorage();
      } else {
        bookOperationsStore.deleteStoryElement(id);
      }
    } catch (error) {
      console.error('Error deleting story element:', error);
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
          onBookTitleChange={title => bookOperationsStore.updateBookTitle(title)}
          onToggleDangerMode={toggleDangerModeModal}
          onTogglePomodoro={togglePomodoroModal}
          isPomodoroActive={isPomodoroActive}
          pomodoroTimeRemaining={editorStateStore.pomodoroTimeRemaining}
          pomodoroPhase={editorStateStore.pomodoroPhase}
          formatTime={formatTime}
          getCurrentPhaseInfo={getCurrentPhaseInfo}
        />

        {openChapters.length > 0 || isBookMetadataVisible ? (
          <Flex direction="column" h="100%" w="100%">
            {/* Custom Tabs */}
            <EditorTabs
              openChapters={openChapters}
              currentChapter={currentChapter || null}
              onTabChange={handleTabChange}
              onCloseTab={handleCloseTab}
              onChapterTitleUpdate={title =>
                currentChapter &&
                chapterOperationsStore.updateChapterTitle(currentChapter.id, title)
              }
              onShowBookMetadata={handleShowBookMetadata}
              isBookMetadataVisible={isBookMetadataVisible}
              isFullscreen={isFullscreen}
              onFullscreenToggle={toggleFullscreen}
            />

            {/* Editor Main Content */}
            <Box flex="1" position="relative" overflowY="auto" id="editor-scroll-container">
              {/* Show Book Metadata if selected */}
              {isBookMetadataVisible && (
                <BookMetadata
                  book={currentBook}
                  title={currentBook.title}
                  author={currentBook.author || ''}
                  description={currentBook.description || ''}
                  targetWordCount={currentBook.targetWordCount?.toString() || ''}
                  notes={currentBook.notes || []}
                  storyElements={currentBook.storyElements || []}
                  onTitleChange={title => bookOperationsStore.updateBookTitle(title)}
                  onAuthorChange={author => bookOperationsStore.updateBookAuthor(author)}
                  onDescriptionChange={description =>
                    bookOperationsStore.updateBookDescription(description)
                  }
                  onTargetWordCountChange={wordCount =>
                    bookOperationsStore.updateBookTargetWordCount(wordCount)
                  }
                  onAddNote={handleAddNote}
                  onUpdateNote={handleUpdateNote}
                  onDeleteNote={handleDeleteNote}
                  onAddStoryElement={handleAddStoryElement}
                  onUpdateStoryElement={handleUpdateStoryElement}
                  onDeleteStoryElement={handleDeleteStoryElement}
                />
              )}

              {/* Show Chapter Editor if a chapter is selected */}
              {currentChapter && !isBookMetadataVisible && (
                <Flex
                  direction="column"
                  h="100%"
                  position={isFullscreen ? 'fixed' : 'relative'}
                  left={isFullscreen ? 0 : undefined}
                  top={isFullscreen ? 0 : undefined}
                  right={isFullscreen ? 0 : undefined}
                  bottom={isFullscreen ? 0 : undefined}
                  zIndex={isFullscreen ? 1000 : undefined}
                  bg={colors.bgColor}
                >
                  {/* Chapter Metadata */}
                  {showSettingsBar && (
                    <ChapterMetadata
                      title={currentChapter.title}
                      targetWordCount={currentChapter.targetWordCount?.toString() || ''}
                      onTitleChange={title =>
                        chapterOperationsStore.updateChapterTitle(currentChapter.id, title)
                      }
                      onTargetWordCountChange={wordCount => {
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
                    onContentChange={handleChapterContentUpdate}
                  />
                </Flex>
              )}

              {/* Show Empty State if there are chapters but none selected */}
              {!currentChapter && !isBookMetadataVisible && (
                <EmptyChapterState onCreateNewChapter={handleCreateChapter} />
              )}
            </Box>
          </Flex>
        ) : (
          // Empty state when no chapters exist yet
          <EmptyChapterState onCreateNewChapter={handleCreateChapter} />
        )}
      </Flex>

      {/* Danger Mode Modal */}
      <DangerModeModal
        isOpen={isDangerModeModalOpen}
        onClose={() => setIsDangerModeModalOpen(false)}
        currentWordCount={currentWordCount}
      />

      {/* Pomodoro Modal */}
      <PomodoroModal isOpen={isPomodoroModalOpen} onClose={() => setIsPomodoroModalOpen(false)} />
    </Box>
  );
});
