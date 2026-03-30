import { Button } from '@/components';
import { useLocalization } from '@/hooks';
import { Flex, Text } from '@chakra-ui/react';
import { FileUp } from 'lucide-react';

/**
 * Button for importing a book from markdown
 */
interface ImportBookButtonProps {
  onClick: () => void;
}

export const ImportBookButton = ({ onClick }: ImportBookButtonProps) => {
  const { t } = useLocalization();

  return (
    <Button onClick={onClick} w="full" variant="outline" size="sm">
      <Flex align="center">
        <FileUp size={14} style={{ marginRight: '8px' }} />
        <Text fontSize="sm" fontWeight="medium">
          {t('editor.import.button')}
        </Text>
      </Flex>
    </Button>
  );
};
