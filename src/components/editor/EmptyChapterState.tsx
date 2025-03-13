'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, BoxProps, Button as ChakraButton, Text } from '@chakra-ui/react';
import { FileText, Plus } from 'lucide-react';

interface EmptyChapterStateProps extends BoxProps {
  onCreateNewChapter: () => Promise<void>;
}

export const EmptyChapterState = ({ onCreateNewChapter, ...props }: EmptyChapterStateProps) => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      flex={1}
      h="100%"
      bg={colors.editorBgColor}
      color={colors.textColor}
      backgroundImage={elementStyles.editorGradient}
      {...props}
    >
      <Box textAlign="center" maxW="500px" p={10}>
        <Text fontSize="lg" mb={2}>
          {t('editor.noChapter.title')}
        </Text>
        <Text fontSize="md" color={colors.mutedTextColor} mb={6}>
          {t('editor.noChapter.description')}
        </Text>
        <ChakraButton
          onClick={onCreateNewChapter}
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
          <Plus size={14} style={{ marginRight: '4px' }} />
          <FileText size={14} />
        </ChakraButton>
      </Box>
    </Box>
  );
}; 