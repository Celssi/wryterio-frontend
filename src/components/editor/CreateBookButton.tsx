import { Button } from '@/components';
import { useLocalization } from '@/hooks';
import { Flex, Text } from '@chakra-ui/react';
import { BookOpen } from 'lucide-react';

/**
 * Button for creating a new book
 */
interface CreateBookButtonProps {
  onClick: () => void;
}

export const CreateBookButton = ({ onClick }: CreateBookButtonProps) => {
  const { t } = useLocalization();

  return (
    <Button onClick={onClick} w="full">
      <Flex align="center">
        <BookOpen size={15} style={{ marginRight: '8px' }} />
        <Text fontSize="sm" fontWeight="medium">
          {t('editor.newBook')}
        </Text>
      </Flex>
    </Button>
  );
};
