import { Button } from '@/components';
import { Flex, Text } from '@chakra-ui/react';
import { FileUp } from 'lucide-react';

/**
 * Button for importing a book from markdown
 */
interface ImportBookButtonProps {
  onClick: () => void;
}

export const ImportBookButton = ({ onClick }: ImportBookButtonProps) => {
  return (
    <Button onClick={onClick} w="full" variant="outline">
      <Flex align="center">
        <FileUp size={15} style={{ marginRight: '8px' }} />
        <Text fontSize="sm" fontWeight="medium">
          Import Book
        </Text>
      </Flex>
    </Button>
  );
};
