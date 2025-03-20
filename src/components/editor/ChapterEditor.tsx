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
  onContentChange: (content: string, chapterId: string) => void;
}

export const ChapterEditor = observer(
  ({
    chapterId,
    content,
    targetWordCount,
    isFullscreen,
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
        {...props}
      >
        <Box
          maxW="800px"
          w="100%"
          h="100%"
          mx="auto"
          position="relative"
          display="flex"
          flexDirection="column"
          pt={isFullscreen ? { base: 4, md: 20 } : { base: 4, md: 4 }}
          pb={10}
          px={4}
        >
          <Flex justifyContent="center" mb={4}>
            <WordCountDisplay currentWordCount={wordCount} targetWordCount={targetWordCount} />
          </Flex>

          <Box
            bg={colors.editorContainerBg}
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
                ? `${animations.pulseAnimation} 1.5s infinite${
                    dangerExtremeMode
                      ? `, ${animations.extremeBgPulseAnimation} 1.5s infinite`
                      : `, ${animations.bgPulseAnimation} 1.5s infinite`
                  }`
                : undefined
            }
            _before={{
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '8px',
              bgGradient: colors.editorTopGradient,
            }}
          >
            <TiptapEditor
              content={content}
              onChange={handleEditorChangeWithDangerMode}
              placeholder={t('editor.placeholders.chapterContent')}
            />
          </Box>
        </Box>
      </Box>
    );
  }
);
