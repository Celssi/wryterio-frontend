'use client';

import {
  ChapterEditor,
  ChapterMetadata,
  EditorControls,
  EmptyChapterState,
  EmptyStateContainer,
} from '@/components';
import { GlowEffect } from '@/components/ui/effects';
import { useColorMode } from '@/components/ui/providers/ColorMode';
import { GradientTitle } from '@/components/ui/typography';
import { useLocalization } from '@/hooks/useLocalization';
import { useToast } from '@/hooks/useToast';
import { useBookStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/textUtils';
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
  const bookStore = useBookStore();
  const editorStateStore = useEditorStateStore();
  const { currentBook, currentChapter, openChapters } = bookStore;

  const toast = useToast();
  const { t } = useLocalization();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  // Use EditorStateStore for settings bar and fullscreen
  const { isFullscreen, showSettingsBar, isDangerMode } = editorStateStore;

  // For danger mode modal
  const [isDangerModeModalOpen, setIsDangerModeModalOpen] = useState(false);

  // Get the edit bar mount from the store
  useEffect(() => {
    editorStateStore.setEditBarMount();
  }, [showSettingsBar, editorStateStore]);

  // Get the mount element from the store
  const editBarMount = editorStateStore.getEditBarMount();

  // Toggle fullscreen function
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    editorStateStore.setFullscreen(newFullscreenState);
    // Notify parent component about fullscreen state change
    if (onFullscreenChange) {
      onFullscreenChange(newFullscreenState);
    }
  };

  // Handler functions for book and chapter management
  const handleBookTitleUpdate = async (title: string) => {
    await bookStore.updateBookTitle(title);
  };

  const handleChapterTitleUpdate = async (title: string) => {
    if (currentChapter) {
      await bookStore.updateChapterTitle(currentChapter.id, title);
    }
  };

  const handleChapterContentUpdate = async (content: string, chapterId: string) => {
    await bookStore.updateChapterContent(chapterId, content);
  };

  const handleChapterTargetWordCountUpdate = async (targetWordCount: string) => {
    if (currentChapter) {
      // Check if this is a subchapter (has parentId) or a main chapter
      if (currentChapter.parentId) {
        // It's a subchapter, use the subchapter-specific method
        await bookStore.updateSubchapterTargetWordCount(currentChapter.id, targetWordCount);
      } else {
        // It's a main chapter
        await bookStore.updateChapterTargetWordCount(currentChapter.id, targetWordCount);
      }
    }
  };

  const createNewChapter = async () => {
    await bookStore.addChapter(
      `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`
    );

    const toastData = t.raw('editor.toasts.chapterCreated') as { title: string; message: string };
    toast.success(toastData.title, toastData.message);
  };

  const handleCloseTab = async (e: ReactMouseEvent, chapterId: string) => {
    e.stopPropagation(); // Prevent tab selection when clicking the close button
    await bookStore.closeChapter(chapterId);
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
            <GlowEffect />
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
          isDangerMode={isDangerMode}
          onBookTitleChange={handleBookTitleUpdate}
          onToggleDangerMode={toggleDangerModeModal}
        />

        {openChapters.length > 0 ? (
          <Flex direction="column" h="100%" w="100%">
            {/* Custom Tabs */}
            <EditorTabs
              openChapters={openChapters}
              currentChapter={currentChapter}
              onTabChange={chapterId => bookStore.selectChapter(chapterId)}
              onCloseTab={handleCloseTab}
              onChapterTitleUpdate={handleChapterTitleUpdate}
              showSettingsBar={showSettingsBar}
              setShowSettingsBar={editorStateStore.toggleSettingsBar}
              isFullscreen={isFullscreen}
              onFullscreenToggle={toggleFullscreen}
            />

            {/* Tab content */}
            <Flex flex={1} direction="column" overflow="hidden">
              {openChapters.map(chapter => (
                <Box
                  key={chapter.id}
                  h="100%"
                  p={0}
                  display={currentChapter?.id === chapter.id ? 'flex' : 'none'}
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
                        _hover={{ bg: 'textareaHoverBg' }}
                        _focus={{
                          boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
                          bg: 'textareaHoverBg',
                          borderColor: 'inputFocusBorderColor',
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
                    <Box
                      position="fixed"
                      top={2}
                      right={4}
                      zIndex={1500}
                      bg={isDark ? 'rgba(15, 23, 30, 0.7)' : 'rgba(255, 255, 255, 0.9)'}
                      borderRadius="md"
                      p={2}
                      boxShadow="md"
                    >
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
