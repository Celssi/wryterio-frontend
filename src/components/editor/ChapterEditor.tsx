'use client';

import {
  TiptapEditor,
  useColorModeHelpers,
  useDangerMode,
  WordCountDisplay,
} from '@/components/editor';
import { useEditSessionTracking, useLocalization } from '@/hooks';
import {
  dangerBgPulse,
  dangerExtremeBgPulse,
  dangerIdleRepeatTransition,
  dangerPulseBoxShadow,
} from '@/lib/motion';
import { countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { observer } from 'mobx-react';

const MotionBox = motion.create(Box);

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
    showSettingsBar: _showSettingsBar = false,
    onContentChange,
    ...props
  }: ChapterEditorProps) => {
    const { elementStyles, colors } = useColorModeHelpers();
    const { t } = useLocalization();
    // Use the edit session tracking hook instead of inline tracking logic
    const { handleEditorChange } = useEditSessionTracking(chapterId, content, onContentChange);

    // Use our new danger mode hook
    const { isDangerMode, dangerIsIdle, dangerExtremeMode, handleDangerModeTyping } =
      useDangerMode(chapterId);

    // Extend handleEditorChange to also handle danger mode
    const handleEditorChangeWithDangerMode = (newContent: string) => {
      handleEditorChange(newContent);
      handleDangerModeTyping();
    };

    const wordCount = countWords(content);
    const dangerIdleActive = isDangerMode && dangerIsIdle;

    return (
      <Box
        flex={1}
        overflowY={isFullscreen ? 'auto' : 'hidden'}
        p={0}
        bg={colors.editorBgColor}
        position={isFullscreen ? 'fixed' : 'relative'}
        display="flex"
        flexDirection="column"
        alignItems="center"
        backgroundImage={elementStyles.editorGradient}
        h={isFullscreen ? '100vh' : '100%'}
        minH={isFullscreen ? '100vh' : 0}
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
          flex={1}
          minH={0}
          h={isFullscreen ? '100%' : '100%'}
          mx="auto"
          position="relative"
          display="flex"
          flexDirection="column"
          pt={isFullscreen ? { base: 4, md: 20 } : { base: 4, md: 3 }}
          pb={isFullscreen ? 16 : { base: 6, md: 8 }}
          px={4}
        >
          <Flex justifyContent="center" mb={{ base: 3, md: 2 }}>
            <WordCountDisplay currentWordCount={wordCount} targetWordCount={targetWordCount} />
          </Flex>

          <MotionBox
            bg={colors.editorContainerBg}
            borderWidth="thin"
            borderColor={colors.inputBorderColor}
            borderRadius="lg"
            flex={1}
            minH={0}
            h={isFullscreen ? '100%' : undefined}
            maxH={isFullscreen ? '100%' : undefined}
            position="relative"
            boxShadow={elementStyles.editorShadow}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            initial={false}
            animate={
              dangerIdleActive
                ? {
                    boxShadow: [...dangerPulseBoxShadow],
                    backgroundColor: dangerExtremeMode
                      ? [...dangerExtremeBgPulse]
                      : [...dangerBgPulse],
                  }
                : {
                    boxShadow: elementStyles.editorShadow,
                    backgroundColor: colors.editorContainerBg,
                  }
            }
            transition={
              dangerIdleActive ? dangerIdleRepeatTransition : { duration: 0.25, ease: 'easeOut' }
            }
          >
            <TiptapEditor
              content={content}
              onChangeAction={handleEditorChangeWithDangerMode}
              placeholder={t('editor.placeholders.chapterContent')}
            />
          </MotionBox>
        </Box>
      </Box>
    );
  }
);
