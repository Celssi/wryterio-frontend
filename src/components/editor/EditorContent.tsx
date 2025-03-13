'use client';

import { EditorControls, EmptyStateContainer } from '@/components';
import { GlowEffect } from '@/components/ui/effects';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { GradientTitle } from '@/components/ui/typography';
import { useLocalization } from '@/hooks/useLocalization';
import { useToast } from '@/hooks/useToast';
import { useBookStore, useEditorStateStore } from '@/stores';
import { countWords } from '@/utils/textUtils';
import {
  Box,
  BoxProps,
  Button as ChakraButton,
  Field,
  Flex,
  Input,
  Text,
  Textarea,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { BookOpen, FileText, Minimize2, Plus, Skull } from 'lucide-react';
import { observer } from 'mobx-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { DangerModeModal } from './DangerModeModal';
import { EditorTabs } from './EditorTabs';
import WordCountIndicator from './WordCountIndicator';

interface EditorContentProps extends BoxProps {
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

export const EditorContent = observer(({ onFullscreenChange, ...props }: EditorContentProps) => {
  const bookStore = useBookStore();
  const editorStateStore = useEditorStateStore();
  const { currentBook, currentChapter, openChapters } = bookStore;

  const toast = useToast();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const { t } = useLocalization();

  // Use EditorStateStore for settings bar and fullscreen
  const { isFullscreen, showSettingsBar, isDangerMode, dangerIsIdle, dangerExtremeMode } =
    editorStateStore;

  // For danger mode modal
  const [isDangerModeModalOpen, setIsDangerModeModalOpen] = useState(false);

  // For tracking idle time in danger mode
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const deleteTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Define pulse animation for danger mode
  const pulseAnimation = keyframes`
    0% { box-shadow: 0 0 0 0 rgba(229, 62, 62, 0.4); }
    70% { box-shadow: 0 0 0 10px rgba(229, 62, 62, 0); }
    100% { box-shadow: 0 0 0 0 rgba(229, 62, 62, 0); }
  `;

  // Define background pulse animation for the textarea in danger mode
  const bgPulseAnimation = keyframes`
    0% { background-color: rgba(229, 62, 62, 0); }
    50% { background-color: rgba(229, 62, 62, 0.1); }
    100% { background-color: rgba(229, 62, 62, 0); }
  `;

  // Define more intense background pulse animation for extreme mode
  const extremeBgPulseAnimation = keyframes`
    0% { background-color: rgba(229, 62, 62, 0); }
    50% { background-color: rgba(229, 62, 62, 0.2); }
    100% { background-color: rgba(229, 62, 62, 0); }
  `;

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

  // Handle book title update
  const handleBookTitleUpdate = async (title: string) => {
    await bookStore.updateBookTitle(title);
  };

  // Handle chapter title update
  const handleChapterTitleUpdate = async (title: string) => {
    if (currentChapter) {
      await bookStore.updateChapterTitle(currentChapter.id, title);
    }
  };

  const handleChapterContentUpdate = async (content: string) => {
    if (currentChapter) {
      await bookStore.updateChapterContent(currentChapter.id, content);
    }
  };

  const handleChapterTargetWordCountUpdate = async (targetWordCount: string) => {
    if (currentChapter) {
      await bookStore.updateChapterTargetWordCount(currentChapter.id, targetWordCount);
    }
  };

  const createNewChapter = async () => {
    await bookStore.addChapter(
      `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`
    );

    const toastData = t.raw('editor.toasts.chapterCreated') as { title: string; message: string };
    toast.success(toastData.title, toastData.message);
  };

  const handleCloseTab = async (e: MouseEvent, chapterId: string) => {
    e.stopPropagation(); // Prevent tab selection when clicking the close button
    await bookStore.closeChapter(chapterId);
  };

  // Toggle danger mode modal
  const toggleDangerModeModal = () => {
    console.log('Toggle danger mode clicked', {
      isDangerMode,
      currentWordCount: currentChapter ? countWords(currentChapter.content) : 0,
    });
    if (isDangerMode) {
      // If already in danger mode, turn it off
      console.log('Turning off danger mode');
      editorStateStore.toggleDangerMode();
    } else {
      // Open modal to configure danger mode
      console.log('Opening danger mode modal');
      setIsDangerModeModalOpen(true);
    }
  };

  // Handle typing in the editor
  const handleEditorChange = async (e: ChangeEvent<HTMLTextAreaElement>, chapterId: string) => {
    const content = e.target.value;

    // Update content in the store
    if (chapterId === currentChapter?.id) {
      await handleChapterContentUpdate(content);
    } else {
      await bookStore.updateChapterContent(chapterId, content);
    }

    // Reset idle timer for danger mode
    if (isDangerMode) {
      editorStateStore.updateDangerLastTypingTime();
      // The updateDangerLastTypingTime action already sets dangerIsIdle to false

      // Reset timers
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }

      // Set new idle timer
      idleTimerRef.current = setTimeout(() => {
        if (isDangerMode) {
          editorStateStore.setDangerIdleState(true);

          // If extreme mode is enabled, set a timer to delete the chapter
          if (dangerExtremeMode) {
            deleteTimerRef.current = setTimeout(async () => {
              if (currentChapter && isDangerMode && dangerExtremeMode) {
                // Delete the chapter
                const currentChapterId = currentChapter.id;
                await bookStore.deleteChapter(currentChapterId);

                // Turn off danger mode
                editorStateStore.toggleDangerMode();

                // Show notification
                toast.error(
                  'Chapter deleted!',
                  'You were idle for too long in extreme danger mode. Your chapter has been deleted.'
                );
              }
            }, 10000); // Additional 10 seconds after idle (total 20s)
          }
        }
      }, 10000); // 10 seconds of inactivity
    }
  };

  // Check if goal has been reached in danger mode
  useEffect(() => {
    if (isDangerMode && currentChapter) {
      const checkDangerModeGoal = () => {
        const currentWordCount = countWords(currentChapter.content);
        const goalReached = editorStateStore.checkDangerModeGoalReached(currentWordCount);

        if (goalReached) {
          // Goal has been reached, turn off danger mode
          editorStateStore.toggleDangerMode();

          // Show notification
          toast.success(
            'Goal achieved!',
            'You have successfully completed your danger mode writing goal!'
          );
        }
      };

      // Check every second
      const intervalId = setInterval(checkDangerModeGoal, 1000);

      return () => {
        clearInterval(intervalId);
      };
    }
  }, [isDangerMode, currentChapter, editorStateStore, toast]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);

  if (!currentBook) {
    return (
      <EmptyStateContainer {...props}>
        <Box textAlign="center">
          <Box position="relative" mb={8} width="100%">
            <GlowEffect />
            <GradientTitle>{t('editor.noBookSelected')}</GradientTitle>
          </Box>
          <Text fontSize="lg" mb={6} maxW="600px" textAlign="center" color={colors.mutedTextColor}>
            {t('editor.welcome.description')}
          </Text>
        </Box>
      </EmptyStateContainer>
    );
  }

  return (
    <Box position="relative" width="100%" height="100%" {...props}>
      {!currentBook ? (
        <EmptyStateContainer {...props}>
          <Box textAlign="center">
            <Box position="relative" mb={8} width="100%">
              <GlowEffect />
              <GradientTitle>{t('editor.noBookSelected')}</GradientTitle>
            </Box>
            <Text
              fontSize="lg"
              mb={6}
              maxW="600px"
              textAlign="center"
              color={colors.mutedTextColor}
            >
              {t('editor.welcome.description')}
            </Text>
          </Box>
        </EmptyStateContainer>
      ) : (
        <Flex direction="column" overflow="hidden" h="100%">
          <Box position="relative" width="100%">
            <Flex
              align="center"
              gap={0}
              justifyContent="space-between"
              borderColor={colors.borderColor}
              bg={colors.headerBg}
            >
              <Flex align="center" flex="1" p={4}>
                <Box display="inline-flex" alignItems="center" p={2}>
                  <BookOpen size={18} color={colors.iconColor} />
                </Box>
                <Input
                  value={currentBook.title}
                  onChange={e => handleBookTitleUpdate(e.target.value)}
                  fontWeight="bold"
                  fontSize="lg"
                  placeholder={t('editor.placeholders.bookTitle')}
                  bg={colors.inputBg}
                  p={{ base: 1.5, md: 2.5 }}
                  pl={{ base: 1, md: 3 }}
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focus={{
                    boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                  }}
                  borderRadius="md"
                  color={colors.headingColor}
                  textOverflow="ellipsis"
                  whiteSpace="nowrap"
                  mr={2}
                />
              </Flex>

              {/* Danger mode button */}
              <ChakraButton
                display="flex"
                alignItems="center"
                p={2}
                mr={2}
                fontSize="sm"
                borderRadius="full"
                bg={isDangerMode ? 'red.500' : 'transparent'}
                border="1px"
                borderColor={isDangerMode ? 'red.500' : 'gray.300'}
                variant="ghost"
                _hover={{
                  bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                }}
                onClick={() => {
                  console.log('Button clicked!');
                  toggleDangerModeModal();
                }}
                data-testid="danger-mode-button"
              >
                <Skull size={16} style={{ marginRight: isDangerMode ? 8 : 0 }} />
                {isDangerMode && 'Danger Mode Active'}
              </ChakraButton>
            </Flex>
            <Box
              position="absolute"
              bottom="-6px"
              left="28px"
              width="40px"
              height="2px"
              bgGradient={colors.accentGradient}
              borderRadius="full"
            />
          </Box>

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
                    {/* Render chapter title input in settings bar when settings bar is open */}
                    {showSettingsBar && currentChapter?.id === chapter.id ? (
                      <Box id="chapter-title-placeholder" />
                    ) : (
                      <Box
                        p={{ base: 2, md: 5 }}
                        borderBottom="1px"
                        borderColor={colors.borderColor}
                        borderRadius="sm"
                        bg={colors.subHeaderBg}
                        position="relative"
                        zIndex="3"
                      >
                        <Flex gap={4} flexDirection={{ base: 'column', md: 'row' }} p={2}>
                          <Field.Root>
                            <Field.Label>{t('editor.placeholders.chapterTitle')}</Field.Label>
                            <Input
                              value={chapter.title}
                              onChange={async e => {
                                if (chapter.id === currentChapter?.id) {
                                  await handleChapterTitleUpdate(e.target.value);
                                } else {
                                  await bookStore.updateChapterTitle(chapter.id, e.target.value);
                                }
                              }}
                              placeholder={t('editor.placeholders.chapterTitle')}
                              fontWeight="semibold"
                              fontSize="md"
                              w="full"
                              p={{ base: 1, md: 2.5 }}
                              pl={{ base: 1.5, md: 3 }}
                              border="1px"
                              borderColor={colors.inputBorderColor}
                              _hover={{ bg: colors.textareaHoverBg }}
                              _focus={{
                                boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
                                bg: colors.textareaHoverBg,
                                borderColor: colors.inputFocusBorderColor,
                              }}
                              borderRadius="md"
                              color={colors.headingColor}
                              textOverflow="ellipsis"
                              whiteSpace="nowrap"
                            />
                          </Field.Root>
                          <Field.Root maxWidth={'200px'}>
                            <Field.Label>{t('editor.placeholders.targetWordCount')}</Field.Label>
                            <Input
                              value={chapter.targetWordCount || ''}
                              onChange={async e => {
                                if (chapter.id === currentChapter?.id) {
                                  await handleChapterTargetWordCountUpdate(e.target.value);
                                } else {
                                  await bookStore.updateChapterTargetWordCount(
                                    chapter.id,
                                    e.target.value
                                  );
                                }
                              }}
                              placeholder={t('editor.placeholders.targetWordCount')}
                              fontWeight="semibold"
                              fontSize="md"
                              w="full"
                              p={{ base: 1, md: 2.5 }}
                              pl={{ base: 1.5, md: 3 }}
                              border="1px"
                              borderColor={colors.inputBorderColor}
                              _hover={{ bg: colors.textareaHoverBg }}
                              _focus={{
                                boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
                                bg: colors.textareaHoverBg,
                                borderColor: colors.inputFocusBorderColor,
                              }}
                              borderRadius="md"
                              color={colors.headingColor}
                              textOverflow="ellipsis"
                              whiteSpace="nowrap"
                            />
                          </Field.Root>
                        </Flex>
                      </Box>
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
                          borderColor={colors.inputBorderColor}
                          _hover={{ bg: colors.textareaHoverBg }}
                          _focus={{
                            boxShadow: '0 0 0 2px rgba(49, 151, 149, 0.6)',
                            bg: colors.textareaHoverBg,
                            borderColor: colors.inputFocusBorderColor,
                          }}
                          borderRadius="md"
                          color={colors.headingColor}
                          textOverflow="ellipsis"
                          whiteSpace="nowrap"
                        />,
                        editBarMount
                      )}
                    <Box
                      flex={1}
                      overflowY="auto"
                      p={0}
                      bg={colors.editorBgColor}
                      position={isFullscreen ? 'fixed' : 'relative'}
                      display="flex"
                      flexDirection="column"
                      alignItems="center"
                      backgroundImage={elementStyles.editorGradient}
                      h={isFullscreen ? '100vh' : 'calc(100% - 84px)'}
                      w={isFullscreen ? '100vw' : 'auto'}
                      top={isFullscreen ? 0 : 'auto'}
                      left={isFullscreen ? 0 : 'auto'}
                      right={isFullscreen ? 0 : 'auto'}
                      bottom={isFullscreen ? 0 : 'auto'}
                      zIndex={isFullscreen ? 1200 : 'auto'}
                      transition="all 0.3s ease"
                    >
                      <Box
                        maxW="800px"
                        w="100%"
                        h="100%"
                        mx="auto"
                        position="relative"
                        display="flex"
                        flexDirection="column"
                        pt={isFullscreen ? 20 : 8}
                        pb={10}
                        px={4}
                      >
                        {/* Word count indicator */}
                        {chapter.targetWordCount && (
                          <Flex justifyContent="center" mb={4}>
                            <WordCountIndicator
                              currentWordCount={countWords(chapter.content)}
                              targetWordCount={chapter.targetWordCount}
                            />
                          </Flex>
                        )}

                        <Box
                          bg={isDark ? 'rgba(15, 23, 30, 0.7)' : 'rgba(255, 255, 255, 0.9)'}
                          borderWidth="1px"
                          borderColor={colors.inputBorderColor}
                          borderRadius="md"
                          h="100%"
                          position="relative"
                          boxShadow={elementStyles.editorShadow}
                          overflow="hidden"
                          display="flex"
                          flexDirection="column"
                          animation={
                            isDangerMode && dangerIsIdle
                              ? `${pulseAnimation} 1.5s infinite`
                              : undefined
                          }
                          _before={{
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '8px',
                            bgGradient: isDark
                              ? 'linear(to-r, rgba(45, 55, 72, 0.3), rgba(45, 55, 72, 0.2), rgba(45, 55, 72, 0.3))'
                              : 'linear(to-r, rgba(226, 232, 240, 0.5), rgba(203, 213, 224, 0.3), rgba(226, 232, 240, 0.5))',
                          }}
                        >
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
                          <Textarea
                            value={chapter.content}
                            onChange={e => handleEditorChange(e, chapter.id)}
                            placeholder={t('editor.placeholders.chapterContent')}
                            size="lg"
                            resize="none"
                            border="none"
                            h="100%"
                            fontSize="md"
                            lineHeight="1.6rem"
                            p={8}
                            _focus={{ boxShadow: 'none' }}
                            bg="transparent"
                            borderRadius="md"
                            color={isDark ? colors.textColor : 'gray.800'}
                            fontFamily="Georgia, serif"
                            letterSpacing="0.01em"
                            backgroundImage={
                              isDark
                                ? 'linear-gradient(transparent 98%, rgba(255, 255, 255, 0.08) 100%)'
                                : 'linear-gradient(transparent 98%, rgba(0, 0, 0, 0.05) 100%)'
                            }
                            css={{
                              animation:
                                isDangerMode && dangerIsIdle
                                  ? `${dangerExtremeMode ? extremeBgPulseAnimation : bgPulseAnimation} ${dangerExtremeMode ? '1s' : '1.5s'} infinite`
                                  : 'none',
                            }}
                            _placeholder={{
                              color: isDark ? 'gray.500' : 'gray.400',
                            }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Flex>
            </Flex>
          ) : (
            <Flex
              justify="center"
              align="center"
              flex={1}
              h="100%"
              bg={colors.editorBgColor}
              color={colors.textColor}
              backgroundImage={elementStyles.editorGradient}
            >
              <Box textAlign="center" maxW="500px" p={10}>
                <Text fontSize="lg" mb={2}>
                  {t('editor.noChapter.title')}
                </Text>
                <Text fontSize="md" color={colors.mutedTextColor} mb={6}>
                  {t('editor.noChapter.description')}
                </Text>
                <ChakraButton
                  onClick={createNewChapter}
                  size="sm"
                  colorScheme="teal"
                  variant="outline"
                  borderRadius="full"
                  px={6}
                  fontWeight="medium"
                  color={isDark ? 'teal.200' : 'teal.600'}
                  borderColor={isDark ? 'teal.400' : 'teal.500'}
                  _hover={{
                    bg: isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(45, 212, 191, 0.08)',
                    borderColor: isDark ? 'teal.300' : 'teal.400',
                  }}
                  title={t('editor.tooltips.addChapter')}
                >
                  <Plus size={14} />
                  <FileText size={14} />
                </ChakraButton>
              </Box>
            </Flex>
          )}
        </Flex>
      )}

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
