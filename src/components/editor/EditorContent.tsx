'use client';

import {
  Box,
  BoxProps,
  Button as ChakraButton,
  Field,
  Flex,
  Input,
  Text,
  Textarea,
  useBreakpointValue,
} from '@chakra-ui/react';
import { BookOpen, FileText, Minimize2, Plus } from 'lucide-react';
import { observer } from 'mobx-react';
import { ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { useAlert } from '@/components/ui/feedback/Alert';
import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { useBookStore } from '@/stores';
import { countWords } from '@/utils/textUtils';

import { EditorTabs } from './EditorTabs';
import WordCountIndicator from './WordCountIndicator';

interface EditorContentProps extends BoxProps {
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

const EmptyStateContainer = (props: BoxProps) => {
  const { colors, elementStyles } = useThemeValues();

  return (
    <Box
      flex={1}
      bg={colors.contentBgColor}
      p={10}
      backgroundImage={elementStyles.editorGradient}
      display="flex"
      alignItems="center"
      justifyContent="center"
      h="100%"
      {...props}
    />
  );
};

const GlowEffect = ({
  top = '-40px',
  left = 'calc(50% - 75px)',
}: {
  top?: string;
  left?: string;
}) => {
  return (
    <Box
      position="absolute"
      top={top}
      left={left}
      w="150px"
      h="150px"
      borderRadius="full"
      bgGradient="radial(teal.900, transparent 70%)"
      filter="blur(40px)"
      opacity={0.5}
      zIndex={0}
    />
  );
};

const GradientTitle = ({ children }: { children: ReactNode }) => {
  const { colors } = useThemeValues();

  return (
    <Text
      fontSize={{ base: '2xl', md: '3xl' }}
      fontWeight="bold"
      bgGradient={colors.titleGradient}
      bgClip="text"
      textAlign="center"
      position="relative"
      zIndex={1}
      letterSpacing="tight"
    >
      {children}
    </Text>
  );
};

export const EditorContent = observer(({ onFullscreenChange, ...props }: EditorContentProps) => {
  const bookStore = useBookStore();
  const { currentBook, currentChapter, openChapters } = bookStore;

  const { showAlert } = useAlert();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const iconSize = useBreakpointValue({ base: 12, md: 14 }) as number;
  const { t } = useLocalization();
  const [showSettingsBar, setShowSettingsBar] = useState(true);
  const [editBarMount, setEditBarMount] = useState<HTMLElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Toggle fullscreen function
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    setIsFullscreen(newFullscreenState);
    // Notify parent component about fullscreen state change
    if (onFullscreenChange) {
      onFullscreenChange(newFullscreenState);
    }
  };

  // Handle body styles when in fullscreen mode
  useEffect(() => {
    if (isFullscreen) {
      // When entering fullscreen, prevent body scrolling
      document.body.style.overflow = 'hidden';
    } else {
      // When exiting fullscreen, restore normal scrolling
      document.body.style.overflow = '';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Find the portal mount point when settings bar is visible
  useEffect(() => {
    if (showSettingsBar) {
      const mountPoint = document.getElementById('chapter-edit-placeholder');
      if (mountPoint) {
        setEditBarMount(mountPoint);
      }
    } else {
      setEditBarMount(null);
    }
  }, [showSettingsBar]);

  // Handle book title update
  const handleBookTitleUpdate = (title: string) => {
    bookStore.updateBookTitle(title);
  };

  // Handle chapter title update
  const handleChapterTitleUpdate = (title: string) => {
    if (currentChapter) {
      bookStore.updateChapterTitle(currentChapter.id, title);
    }
  };

  const handleChapterContentUpdate = (content: string) => {
    if (currentChapter) {
      bookStore.updateChapterContent(currentChapter.id, content);
    }
  };

  const handleChapterTargetWordCountUpdate = (targetWordCount: string) => {
    if (currentChapter) {
      bookStore.updateChapterTargetWordCount(currentChapter.id, targetWordCount);
    }
  };

  const showToast = (
    title: string,
    message: string,
    type: 'success' | 'error' | 'info' = 'info'
  ) => {
    showAlert(message, type, title);
  };

  const createNewChapter = () => {
    bookStore.addChapter(
      `${t('editor.newChapter')} ${currentBook?.chapters.length ? currentBook.chapters.length + 1 : 1}`
    );

    const toastData = t.raw('editor.toasts.chapterCreated') as { title: string; message: string };
    showToast(toastData.title, toastData.message, 'success');
  };

  // Handle changing tabs
  const handleTabChange = (chapterId: string) => {
    bookStore.selectChapter(chapterId);
  };

  // Handle closing a tab
  const handleCloseTab = (e: MouseEvent, chapterId: string) => {
    e.stopPropagation(); // Prevent tab selection when clicking the close button
    bookStore.closeChapter(chapterId);
  };

  if (!currentBook) {
    return (
      <EmptyStateContainer {...props}>
        <Box textAlign="center">
          <Box position="relative" mb={8} width="100%">
            <GlowEffect />
            <GradientTitle>{t('editor.welcome.title')}</GradientTitle>
          </Box>
          <Text fontSize="lg" mb={6} maxW="600px" textAlign="center" color={colors.mutedTextColor}>
            {t('editor.welcome.description')}
          </Text>
        </Box>
      </EmptyStateContainer>
    );
  }

  return (
    <Box
      flex={1}
      overflow="hidden"
      bg={colors.contentBgColor}
      position="relative"
      zIndex={isFullscreen ? '1100' : '5'}
      pt={{ base: '4.5rem', md: 0 }}
      display="flex"
      flexDirection="column"
      h="100%"
      w={isFullscreen ? '100vw' : 'auto'}
      ml={isFullscreen ? 0 : undefined}
      borderLeft={isFullscreen ? 'none' : undefined}
      {...props}
    >
      <Flex direction="column" h="100%" w="100%" position="relative" overflow="hidden">
        <Flex
          px={{ base: 2, md: 6 }}
          py={{ base: 2, md: 4 }}
          justify="space-between"
          align="center"
          borderBottom="1px"
          borderColor={colors.borderColor}
          bg={colors.headerBg}
          position="relative"
          mt={{ base: 2, md: 0 }}
        >
          <Box position="relative" width="100%">
            <Flex align="center" gap={0}>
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

          <ChakraButton
            size={{ base: 'xs', md: 'sm' }}
            colorScheme="teal"
            borderRadius="md"
            bg={colors.primaryButtonBg}
            color="white"
            _hover={{
              bg: colors.primaryButtonHoverBg,
            }}
            onClick={createNewChapter}
            py={{ base: 1, md: 1.5 }}
            px={{ base: 2, md: 3 }}
            fontWeight="medium"
            boxShadow={elementStyles.boxShadowSm}
            height="auto"
            title={t('editor.tooltips.newChapter')}
          >
            <Plus size={iconSize} />
            <FileText size={iconSize} color={colors.iconColor} />
          </ChakraButton>
        </Flex>

        {/* Content editor */}
        <Box overflow="auto" flex={1} h="calc(100% - 72px)" w="100%">
          {openChapters.length > 0 ? (
            <Flex direction="column" h="100%" w="100%">
              {/* Custom Tabs */}
              <EditorTabs
                openChapters={openChapters}
                currentChapter={currentChapter}
                onTabChange={handleTabChange}
                onCloseTab={handleCloseTab}
                onChapterTitleUpdate={handleChapterTitleUpdate}
                showSettingsBar={showSettingsBar}
                setShowSettingsBar={setShowSettingsBar}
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
                              onChange={e => {
                                if (chapter.id === currentChapter?.id) {
                                  handleChapterTitleUpdate(e.target.value);
                                } else {
                                  bookStore.updateChapterTitle(chapter.id, e.target.value);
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
                              onChange={e => {
                                if (chapter.id === currentChapter?.id) {
                                  handleChapterTargetWordCountUpdate(e.target.value);
                                } else {
                                  bookStore.updateChapterTargetWordCount(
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
                            onChange={e => {
                              if (chapter.id === currentChapter?.id) {
                                handleChapterContentUpdate(e.target.value);
                              } else {
                                bookStore.updateChapterContent(chapter.id, e.target.value);
                              }
                            }}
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
                            background={
                              isDark
                                ? 'linear-gradient(transparent 98%, rgba(255, 255, 255, 0.08) 100%)'
                                : 'linear-gradient(transparent 98%, rgba(0, 0, 0, 0.05) 100%)'
                            }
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
                <Box
                  borderWidth="1px"
                  borderColor={colors.inputBorderColor}
                  borderRadius="full"
                  width="80px"
                  height="80px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  mx="auto"
                  mb={6}
                  bgGradient="radial(rgba(45, 55, 72, 0.3), transparent 70%)"
                >
                  <Plus size={28} color={colors.iconColor} />
                </Box>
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
                  <FileText size={14} color={isDark ? 'teal.200' : 'teal.600'} />
                </ChakraButton>
              </Box>
            </Flex>
          )}
        </Box>
      </Flex>
    </Box>
  );
});
