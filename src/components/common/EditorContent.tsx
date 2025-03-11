import {
  Box,
  BoxProps,
  Button as ChakraButton,
  Flex,
  Input,
  Text,
  Textarea,
  useBreakpointValue,
  IconButton,
} from '@chakra-ui/react';
import { useColorMode, useThemeValues } from '@/components/ui/color-mode';
import { BookOpen, FileText, Plus, X } from 'lucide-react';
import { ReactNode } from 'react';
import { observer } from 'mobx-react-lite';
import { useBookStore } from '@/stores';
import { useLocalization } from '@/hooks/useLocalization';
import { useAlert } from '@/components/ui/alert';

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

export const EditorContent = observer(({ ...props }: BoxProps) => {
  const bookStore = useBookStore();
  const { currentBook, currentChapter, openChapters } = bookStore;

  const { showAlert } = useAlert();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const iconSize = useBreakpointValue({ base: 12, md: 14 }) as number;
  const { t } = useLocalization();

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
  const handleCloseTab = (e: React.MouseEvent, chapterId: string) => {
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
      zIndex="5"
      pt={{ base: '4.5rem', md: 0 }}
      display="flex"
      flexDirection="column"
      h="100%"
      {...props}
    >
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
          <FileText size={iconSize} />
        </ChakraButton>
      </Flex>

      {/* Content editor */}
      <Box overflow="auto" flex={1} h="calc(100% - 72px)">
        {openChapters.length > 0 ? (
          <Flex direction="column" h="100%">
            {/* Custom Tabs */}
            <Flex 
              overflowX="auto" 
              overflowY="hidden" 
              whiteSpace="nowrap"
              bg={colors.subHeaderBg}
              borderBottom="1px"
              borderColor={colors.borderColor}
              css={{
                '&::-webkit-scrollbar': {
                  width: '8px',
                  height: '8px',
                  background: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  borderRadius: 'full',
                },
              }}
            >
              {openChapters.map(chapter => (
                <Flex 
                  key={chapter.id}
                  direction="row"
                  align="center"
                  py={3}
                  px={4}
                  cursor="pointer"
                  onClick={() => handleTabChange(chapter.id)}
                  fontWeight="medium"
                  fontSize="sm"
                  color={currentChapter?.id === chapter.id 
                    ? (isDark ? 'teal.200' : 'teal.600')
                    : colors.textColor
                  }
                  borderBottomWidth="2px"
                  borderBottomColor={currentChapter?.id === chapter.id 
                    ? (isDark ? 'teal.200' : 'teal.500')
                    : 'transparent'
                  }
                  bg={currentChapter?.id === chapter.id 
                    ? (isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(45, 212, 191, 0.08)')
                    : 'transparent'
                  }
                  transition="all 0.2s"
                  _hover={{
                    color: isDark ? 'teal.200' : 'teal.600',
                  }}
                  role="tab"
                  aria-selected={currentChapter?.id === chapter.id}
                >
                  <FileText size={14} />
                  <Text maxW="160px" overflow="hidden" textOverflow="ellipsis" ml={2}>
                    {chapter.title}
                  </Text>
                  <ChakraButton
                    aria-label="Close tab"
                    size="xs"
                    variant="ghost"
                    ml={1}
                    onClick={(e) => handleCloseTab(e, chapter.id)}
                    borderRadius="full"
                    minW="auto"
                    p={1}
                    _hover={{
                      bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    }}
                  >
                    <X size={14} />
                  </ChakraButton>
                </Flex>
              ))}
            </Flex>

            {/* Tab content */}
            <Flex flex={1} direction="column" overflow="hidden">
              {openChapters.map(chapter => (
                <Box 
                  key={chapter.id} 
                  h="100%" 
                  p={0} 
                  display={currentChapter?.id === chapter.id ? "flex" : "none"}
                  flexDirection="column"
                  flex={1}
                >
                  <Box
                    p={{ base: 2, md: 5 }}
                    borderBottom="1px"
                    borderColor={colors.borderColor}
                    borderRadius="sm"
                    bg={colors.subHeaderBg}
                    position="relative"
                    zIndex="3"
                  >
                    <Flex align="center" gap={0}>
                      <Box display="inline-flex" alignItems="center" p={{ base: 1, md: 2 }}>
                        <FileText size={18} color={colors.iconColor} />
                      </Box>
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
                    </Flex>
                  </Box>

                  <Box
                    flex={1}
                    overflowY="auto"
                    p={0}
                    bg={colors.editorBgColor}
                    position="relative"
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    backgroundImage={elementStyles.editorGradient}
                    h="calc(100% - 84px)"
                  >
                    <Box
                      maxW="800px"
                      w="100%"
                      h="100%"
                      mx="auto"
                      position="relative"
                      display="flex"
                      flexDirection="column"
                      pt={8}
                      pb={10}
                      px={4}
                    >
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
                <FileText size={14} />
              </ChakraButton>
            </Box>
          </Flex>
        )}
      </Box>
    </Box>
  );
});
