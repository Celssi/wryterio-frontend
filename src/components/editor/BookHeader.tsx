'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { IconButton, WordCountDisplay } from '@/components/editor/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { countBookWords } from '@/utils/wordCountUtils';
import { Box, BoxProps, Flex, Input } from '@chakra-ui/react';
import { BookOpen, FileQuestion, Skull, User } from 'lucide-react';

interface BookHeaderProps extends BoxProps {
  bookTitle: string;
  isDangerMode: boolean;
  book: Book;
  onBookTitleChange: (title: string) => Promise<void>;
  onToggleDangerMode: () => void;
}

export const BookHeader = ({
  bookTitle,
  isDangerMode,
  book,
  onBookTitleChange,
  onToggleDangerMode,
  ...props
}: BookHeaderProps) => {
  const { t } = useLocalization();
  const { colors } = useColorModeHelpers();

  return (
    <Box position="relative" width="100%" {...props}>
      <Flex
        align="center"
        gap={0}
        justifyContent="space-between"
        borderColor={colors.borderColor}
        bg={colors.headerBg}
      >
        <Flex align="center" flex="1" p={4}>
          <Box
            display="inline-flex"
            alignItems="center"
            p={2}
            visibility={{ base: 'hidden', md: 'visible' }}
          >
            <BookOpen size={18} color={colors.iconColor} />
          </Box>
          <Input
            value={bookTitle}
            onChange={e => onBookTitleChange(e.target.value)}
            fontWeight="bold"
            fontSize="lg"
            placeholder={t('editor.placeholders.bookTitle')}
            bg={colors.inputBg}
            p={{ base: 1.5, md: 2.5 }}
            pl={{ base: 1, md: 3 }}
            border="1px"
            borderColor={colors.inputBorderColor}
            boxShadow={colors.inputBoxShadow}
            _hover={{ bg: colors.textareaHoverBg }}
            _focus={{
              boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
              bg: colors.textareaHoverBg,
              borderColor: colors.inputFocusBorderColor,
              outline: 'none',
            }}
            _placeholder={{
              color: colors.inputPlaceholderColor,
              opacity: 0.8,
            }}
            borderRadius="md"
            color={colors.headingColor}
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            mr={2}
            ml={{ base: 2, md: 0 }}
          />

          {/* Word count display - now using our reusable component */}
          {book && (
            <WordCountDisplay
              currentWordCount={countBookWords(book.chapters)}
              targetWordCount={book.targetWordCount}
              ml="auto"
              mr={4}
              display={{ base: 'none', md: 'flex' }}
              minW="150px"
              pl={4}
            />
          )}
        </Flex>

        {/* Profile button - using the IconButton component */}
        <IconButton icon={User} href="/profile" aria-label="Profile" data-testid="profile-button" />

        {/* Guide button - using the IconButton component */}
        <IconButton
          icon={FileQuestion}
          href="/guide"
          aria-label="Guide"
          data-testid="guide-button"
        />

        {/* Danger mode button - using the IconButton component */}
        <IconButton
          icon={Skull}
          isActive={isDangerMode}
          label={isDangerMode ? t('editor.dangerMode.dangerModeActive') : undefined}
          onClick={onToggleDangerMode}
          data-testid="danger-mode-button"
          bg={isDangerMode ? 'red.500' : undefined}
          borderColor={isDangerMode ? 'red.500' : undefined}
          _hover={{
            bg: isDangerMode ? 'red.600' : undefined,
          }}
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
  );
};
