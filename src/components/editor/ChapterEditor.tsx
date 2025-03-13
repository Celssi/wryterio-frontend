'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { countWords } from '@/utils/textUtils';
import { Box, BoxProps, Flex, Textarea } from '@chakra-ui/react';
import { ChangeEvent } from 'react';
import WordCountIndicator from './WordCountIndicator';
import { useDangerMode } from './hooks/useDangerMode';
import { useLocalization } from '@/hooks/useLocalization';

interface ChapterEditorProps extends BoxProps {
  chapterId: string;
  content: string;
  targetWordCount?: string;
  isFullscreen: boolean;
  onContentChange: (content: string, chapterId: string) => void;
}

export const ChapterEditor = ({
  chapterId,
  content,
  targetWordCount,
  isFullscreen,
  onContentChange,
  ...props
}: ChapterEditorProps) => {
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const { t } = useLocalization();
  
  // Use our new danger mode hook
  const { isDangerMode, dangerIsIdle, dangerExtremeMode, handleDangerModeTyping, animations } = 
    useDangerMode(chapterId);

  // Handle typing in the editor
  const handleEditorChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    onContentChange(newContent, chapterId);
    
    // Handle danger mode typing
    handleDangerModeTyping();
  };

  const currentWordCount = countWords(content);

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
        pt={isFullscreen ? 20 : 8}
        pb={10}
        px={4}
      >
        {/* Word count indicator */}
        {targetWordCount && (
          <Flex justifyContent="center" mb={4}>
            <WordCountIndicator
              currentWordCount={currentWordCount}
              targetWordCount={targetWordCount}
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
              ? `${animations.pulseAnimation} 1.5s infinite`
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
          <Textarea
            value={content}
            onChange={handleEditorChange}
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
                  ? `${dangerExtremeMode ? animations.extremeBgPulseAnimation : animations.bgPulseAnimation} ${dangerExtremeMode ? '1s' : '1.5s'} infinite`
                  : 'none',
            }}
            _placeholder={{
              color: isDark ? 'gray.500' : 'gray.400',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}; 