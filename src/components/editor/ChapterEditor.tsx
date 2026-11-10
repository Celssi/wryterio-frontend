'use client';

import {
  TiptapEditor,
  useColorModeHelpers,
  useDangerMode,
  WordCountDisplay,
} from '@/components/editor';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import {
  dangerBgPulse,
  dangerExtremeBgPulse,
  dangerIdleRepeatTransition,
  dangerPulseBoxShadow,
} from '@/lib/motion';
import { auth } from '@/services';
import { useBookStateStore } from '@/stores';
import { countWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex, Text } from '@chakra-ui/react';
import { m } from 'framer-motion';
import { observer } from 'mobx-react';

const MotionBox = m.create(Box);

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type ImageUploadResult = { url: string } | { errorKey: 'invalidType' | 'tooLarge' };

async function uploadChapterImage(file: File, bookId: string): Promise<ImageUploadResult> {
  if (!IMAGE_TYPES.includes(file.type)) {
    return { errorKey: 'invalidType' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { errorKey: 'tooLarge' };
  }

  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Not authenticated');

  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`/api/images/${bookId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Upload failed');
  }

  const { url } = (await res.json()) as { url: string };
  return { url };
}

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
  chapterTitle?: string;
  content: string;
  targetWordCount?: string;
  isFullscreen: boolean;
  showSettingsBar?: boolean;
  onContentChange: (content: string, chapterId: string) => void;
}

export const ChapterEditor = observer(
  ({
    chapterId,
    chapterTitle,
    content,
    targetWordCount,
    isFullscreen,
    showSettingsBar: _showSettingsBar = false,
    onContentChange,
    ...props
  }: ChapterEditorProps) => {
    const { elementStyles, colors } = useColorModeHelpers();
    const { t } = useLocalization();
    const toast = useToast();
    const bookId = useBookStateStore().currentBook?.id;

    const handleImageUpload = async (file: File): Promise<string | null> => {
      if (!bookId) return null;
      try {
        const result = await uploadChapterImage(file, bookId);
        if ('errorKey' in result) {
          toast.error(
            t('editor.images.uploadFailed'),
            t(`editor.images.${result.errorKey}Message`)
          );
          return null;
        }
        return result.url;
      } catch (err) {
        toast.error(
          t('editor.images.uploadFailed'),
          err instanceof Error ? err.message : t('editor.images.uploadFailedMessage')
        );
        return null;
      }
    };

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
          maxW="prose"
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
          {chapterTitle && (
            <Text
              display={{ base: 'block', md: isFullscreen ? 'block' : 'none' }}
              textAlign="center"
              fontSize="sm"
              fontWeight="semibold"
              color={colors.headingColor}
              truncate
              mb={1}
              px={2}
              title={chapterTitle}
            >
              <Box as="span" className="sr-only">
                {t('editor.a11y.currentChapter')}:{' '}
              </Box>
              {chapterTitle}
            </Text>
          )}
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
              onImageUpload={bookId ? handleImageUpload : undefined}
              placeholder={t('editor.placeholders.chapterContent')}
              ariaLabel={
                chapterTitle
                  ? t('editor.a11y.chapterTextNamed', { title: chapterTitle })
                  : t('editor.a11y.chapterText')
              }
            />
          </MotionBox>
        </Box>
      </Box>
    );
  }
);
