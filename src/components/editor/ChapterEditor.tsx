'use client';

import {
  TiptapEditor,
  useColorModeHelpers,
  useDangerMode,
  WordCountDisplay,
} from '@/components/editor';
import { useLocalization } from '@/hooks';
import {
  dangerBgPulse,
  dangerExtremeBgPulse,
  dangerIdleRepeatTransition,
  dangerPulseBoxShadow,
} from '@/lib/motion';
import { countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex } from '@chakra-ui/react';
import { m } from 'framer-motion';
import { observer } from 'mobx-react';

const MotionBox = m.create(Box);

function chapterShell(isFullscreen: boolean) {
  if (!isFullscreen) {
    return {
      overflowY: 'hidden' as const,
      position: 'relative' as const,
      h: '100%',
      minH: 0,
      w: '100%',
      top: 'auto' as const,
      left: 'auto' as const,
      right: 'auto' as const,
      bottom: 'auto' as const,
      zIndex: 'auto' as const,
      contentPt: { base: 4, md: 3 },
      contentPb: { base: 6, md: 8 },
      motionH: undefined,
      motionMaxH: undefined,
    };
  }

  return {
    overflowY: 'auto' as const,
    position: 'fixed' as const,
    h: '100vh',
    minH: '100vh',
    w: '100vw',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1200,
    contentPt: { base: 4, md: 20 },
    contentPb: 16,
    motionH: '100%',
    motionMaxH: '100%',
  };
}

function dangerEditorMotion(
  dangerIdleActive: boolean,
  dangerExtremeMode: boolean,
  restingShadow: string,
  restingBackground: string
) {
  if (!dangerIdleActive) {
    return {
      animate: {
        boxShadow: restingShadow,
        backgroundColor: restingBackground,
      },
      transition: { duration: 0.25, ease: 'easeOut' as const },
    };
  }

  return {
    animate: {
      boxShadow: [...dangerPulseBoxShadow],
      backgroundColor: dangerExtremeMode ? [...dangerExtremeBgPulse] : [...dangerBgPulse],
    },
    transition: dangerIdleRepeatTransition,
  };
}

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

    const handleEditorChange = (newContent: string) => {
      onContentChange(newContent, chapterId);
    };

    // Use our new danger mode hook
    const { isDangerMode, dangerIsIdle, dangerExtremeMode, handleDangerModeTyping } =
      useDangerMode(chapterId);

    // Extend handleEditorChange to also handle danger mode
    const handleEditorChangeWithDangerMode = (newContent: string) => {
      handleEditorChange(newContent);
      handleDangerModeTyping();
    };

    const wordCount = countWords(content);
    const shell = chapterShell(isFullscreen);
    const motion = dangerEditorMotion(
      isDangerMode && dangerIsIdle,
      dangerExtremeMode,
      elementStyles.editorShadow,
      colors.editorContainerBg
    );

    return (
      <Box
        flex={1}
        overflowY={shell.overflowY}
        p={0}
        bg={colors.editorBgColor}
        position={shell.position}
        display="flex"
        flexDirection="column"
        alignItems="center"
        backgroundImage={elementStyles.editorGradient}
        h={shell.h}
        minH={shell.minH}
        w={shell.w}
        top={shell.top}
        left={shell.left}
        right={shell.right}
        bottom={shell.bottom}
        zIndex={shell.zIndex}
        transition="all 0.3s ease"
        {...props}
      >
        <Box
          maxW="800px"
          w="100%"
          flex={1}
          minH={0}
          h="100%"
          mx="auto"
          position="relative"
          display="flex"
          flexDirection="column"
          pt={shell.contentPt}
          pb={shell.contentPb}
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
            h={shell.motionH}
            maxH={shell.motionMaxH}
            position="relative"
            boxShadow={elementStyles.editorShadow}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            initial={false}
            animate={motion.animate}
            transition={motion.transition}
          >
            <TiptapEditor
              key={chapterId}
              chapterId={chapterId}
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
