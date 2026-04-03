'use client';

import {
  TiptapEditor,
  useColorModeHelpers,
  useDangerMode,
  WordCountDisplay,
} from '@/components/editor';
import { useThemeValues } from '@/components/ui';
import { useEditSessionTracking, useLocalization } from '@/hooks';
import { useBookStateStore } from '@/stores';
import { countTotalWords, countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex } from '@chakra-ui/react';
import { observer } from 'mobx-react';

interface ChapterEditorProps extends BoxProps {
  chapterId: string;
  content: string;
  targetWordCount?: string;
  isFullscreen: boolean;
  showSettingsBar?: boolean;
  onContentChange: (content: string, chapterId: string) => void;
}

export const ChapterEditor = observer(
  ({
    chapterId,
    content,
    targetWordCount,
    isFullscreen,
    showSettingsBar = false,
    onContentChange,
    ...props
  }: ChapterEditorProps) => {
    const { elementStyles } = useColorModeHelpers();
    const { colors } = useThemeValues();
    const { t } = useLocalization();
    const bookStore = useBookStateStore();

    // Use the edit session tracking hook instead of inline tracking logic
    const { handleEditorChange } = useEditSessionTracking(chapterId, content, onContentChange);

    // Get the chapter to check if it has subchapters or is a subchapter
    const chapter = bookStore.findChapterOrSubchapterById(chapterId);
    const hasSubchapters = chapter && chapter.subchapters && chapter.subchapters.length > 0;

    // Use our new danger mode hook
    const { isDangerMode, dangerIsIdle, dangerExtremeMode, handleDangerModeTyping, animations } =
      useDangerMode(chapterId);

    // Extend handleEditorChange to also handle danger mode
    const handleEditorChangeWithDangerMode = (newContent: string) => {
      handleEditorChange(newContent);
      handleDangerModeTyping();
    };

    // Count words in this chapter (including subchapters if it's a parent chapter)
    let wordCount = countWords(content);
    if (hasSubchapters) {
      wordCount = countTotalWords(content, chapter?.subchapters || []);
    }

    return (
      <Box
        flex={1}
        overflowY={isFullscreen ? 'auto' : 'visible'}
        p={0}
        bg={colors.editorBgColor}
        position={isFullscreen ? 'fixed' : 'relative'}
        display="flex"
        flexDirection="column"
        alignItems="center"
        backgroundImage={elementStyles.editorGradient}
        h={isFullscreen ? '100vh' : undefined}
        minH={isFullscreen ? '100vh' : undefined}
        w={isFullscreen ? '100vw' : '100%'}
        top={isFullscreen ? 0 : 'auto'}
        left={isFullscreen ? 0 : 'auto'}
        right={isFullscreen ? 0 : 'auto'}
        bottom={isFullscreen ? 0 : 'auto'}
        zIndex={isFullscreen ? 1200 : 'auto'}
        transition="all 0.3s ease"
        {...props}
      >
        <Box
          maxW="800px"
          w="100%"
          h={isFullscreen ? '100%' : undefined}
          minH={isFullscreen ? '100%' : undefined}
          mx="auto"
          position="relative"
          display="flex"
          flexDirection="column"
          pt={isFullscreen ? { base: 4, md: 20 } : { base: 8, md: 4 }}
          pb={isFullscreen ? 16 : 16}
          px={4}
        >
          <Flex justifyContent="center" mb={{ base: 6, md: 4 }}>
            <WordCountDisplay currentWordCount={wordCount} targetWordCount={targetWordCount} />
          </Flex>

          <Box
            bg={colors.editorContainerBg}
            borderWidth="thin"
            borderColor={colors.inputBorderColor}
            borderRadius="lg"
            h={
              isFullscreen
                ? '100%'
                : showSettingsBar
                  ? 'calc(100vh - 350px)'
                  : 'calc(100vh - 250px)'
            }
            maxH={
              isFullscreen
                ? '100%'
                : showSettingsBar
                  ? 'calc(100vh - 350px)'
                  : 'calc(100vh - 250px)'
            }
            minH={isFullscreen ? '100%' : '400px'}
            position="relative"
            boxShadow={elementStyles.editorShadow}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            animation={
              isDangerMode && dangerIsIdle
                ? `${animations.pulseAnimation} 1.5s infinite${
                    dangerExtremeMode
                      ? `, ${animations.extremeBgPulseAnimation} 1.5s infinite`
                      : `, ${animations.bgPulseAnimation} 1.5s infinite`
                  }`
                : undefined
            }
          >
            <TiptapEditor
              content={content}
              onChangeAction={handleEditorChangeWithDangerMode}
              placeholder={t('editor.placeholders.chapterContent')}
            />
          </Box>
        </Box>
      </Box>
    );
  }
);
