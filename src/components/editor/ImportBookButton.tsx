import { SidebarIconButton } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { FileUp } from 'lucide-react';

interface ImportBookButtonProps {
  onClick: () => void;
}

export const ImportBookButton = ({ onClick }: ImportBookButtonProps) => {
  const { t } = useLocalization();

  return (
    <SidebarIconButton icon={FileUp} variant="outline" onClick={onClick}>
      {t('editor.import.button')}
    </SidebarIconButton>
  );
};
