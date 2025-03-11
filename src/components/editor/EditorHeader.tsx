import { Box, Flex, Input } from '@chakra-ui/react';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Book } from '@/models';

/**
 * Header for the editor with book title and controls
 */
interface EditorHeaderProps {
  book: Book | null;
  onTitleChange: (title: string) => void;
  showSettings?: boolean;
}

export const EditorHeader = ({ book, onTitleChange, showSettings = true }: EditorHeaderProps) => {
  const { colors } = useThemeValues();
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const { t } = useLocalization();

  if (!book) return null;

  return (
    <Flex
      w="100%"
      justifyContent="space-between"
      alignItems="center"
      py={4}
      pl={4}
      pr={2}
      borderBottomWidth="1px"
      borderBottomColor={colors.borderColor}
      bg={colors.subHeaderBg}
    >
      <Box flex={1} mr={4}>
        <Input
          value={book.title}
          onChange={e => onTitleChange(e.target.value)}
          variant="flushed"
          placeholder={t('editor.placeholders.bookTitle')}
          fontSize="lg"
          fontWeight="medium"
          color={colors.headingColor}
          borderColor={isDark ? 'whiteAlpha.300' : 'blackAlpha.300'}
          _hover={{
            borderColor: isDark ? 'whiteAlpha.400' : 'blackAlpha.400',
          }}
          _focus={{
            borderColor: isDark ? 'teal.300' : 'teal.500',
            boxShadow: 'none',
          }}
        />
      </Box>
      {showSettings && <Box id="chapter-edit-placeholder" />}
    </Flex>
  );
};
