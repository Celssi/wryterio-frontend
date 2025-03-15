import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { Button, Flex, Text } from '@chakra-ui/react';
import { BookOpen } from 'lucide-react';

/**
 * Button for creating a new book
 */
interface CreateBookButtonProps {
  onClick: () => void;
}

export const CreateBookButton = ({ onClick }: CreateBookButtonProps) => {
  const { colors, elementStyles, animations } = useThemeValues();
  const { colorMode } = useColorMode();
  const { t } = useLocalization();

  return (
    <Button
      onClick={onClick}
      w="full"
      py={4}
      height="48px"
      minHeight="48px"
      aria-label={t('editor.newBook')}
      fontWeight="medium"
      borderRadius="md"
      borderWidth="2px"
      borderColor={colors.primaryButtonBorder}
      bg={colors.primaryButtonBg}
      color={colorMode === 'dark' ? 'white' : 'white'}
      _hover={{
        transform: animations.buttonHover.transform,
        boxShadow: elementStyles.buttonShadow,
        bg: colors.primaryButtonHoverBg,
        borderColor: colors.primaryButtonHoverBorder,
      }}
      transition="all 0.2s"
      boxShadow={elementStyles.boxShadowLg}
    >
      <Flex align="center">
        <BookOpen size={15} style={{ marginRight: '8px' }} />
        <Text fontSize="sm" fontWeight="medium">
          {t('editor.newBook')}
        </Text>
      </Flex>
    </Button>
  );
};
