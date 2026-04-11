import { SidebarIconButton } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { BookOpen } from 'lucide-react';

interface CreateBookButtonProps {
  onClick: () => void;
}

export const CreateBookButton = ({ onClick }: CreateBookButtonProps) => {
  const { t } = useLocalization();

  return (
    <SidebarIconButton icon={BookOpen} onClick={onClick}>
      {t('editor.newBook')}
    </SidebarIconButton>
  );
};
