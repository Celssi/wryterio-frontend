'use client';

import { SidebarItem, SidebarItemProps } from '@/components/ui/navigation/SidebarItem';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import { countWords } from '@/utils/wordCountUtils';
import { Book, FileText } from 'lucide-react';
import { useState } from 'react';

export interface DocumentItemProps extends Omit<SidebarItemProps, 'icon' | 'childItems'> {
  type: 'book' | 'chapter';
  hasSubItems?: boolean;
  subItems?: DocumentSubItem[];
  content?: string;
  targetWordCount?: string | number;
  chapters?: DocumentSubItem[];
}

export interface DocumentSubItem {
  id: string;
  title: string;
  type: 'chapter';
  hasSubItems?: boolean;
  subItems?: DocumentSubItem[];
  isActive?: boolean;
  content?: string;
  targetWordCount?: string | number;
}

const EMPTY_SUB_ITEMS: DocumentSubItem[] = [];
const EMPTY_CHAPTERS: DocumentSubItem[] = [];

function calculateTotalWords(items: DocumentSubItem[] = []): number {
  return items.reduce((sum, item) => {
    let total = sum + countWords(item.content || '');
    if (item.subItems?.length) {
      total += calculateTotalWords(item.subItems);
    }
    return total;
  }, 0);
}

function getIconColor(
  type: 'book' | 'chapter',
  content: string,
  subItems: DocumentSubItem[],
  chapters: DocumentSubItem[],
  targetWordCount?: string | number
): string {
  let wordCount = 0;
  let itemHasContent = false;

  if (type === 'book') {
    wordCount = chapters.reduce((sum, ch) => sum + countWords(ch.content || ''), 0);
    itemHasContent = wordCount > 0;
  } else {
    wordCount = countWords(content || '');
    if (subItems.length > 0) {
      wordCount += calculateTotalWords(subItems);
    }
    itemHasContent = !!content || wordCount > 0;
  }

  return getStatusHexColor(
    wordCount,
    targetWordCount,
    true,
    document.documentElement.dataset.theme === 'dark',
    itemHasContent
  );
}

function DocumentTypeIcon({ type, iconColor }: { type: 'book' | 'chapter'; iconColor: string }) {
  if (type === 'book') {
    return <Book size={18} color={iconColor} />;
  }
  return <FileText size={18} color={iconColor} />;
}

function DocumentSubItemsList({ subItems, level }: { subItems: DocumentSubItem[]; level: number }) {
  if (!subItems.length) return null;

  return (
    <>
      {subItems.map(item => (
        <DocumentItem
          key={item.id}
          label={item.title}
          type={item.type}
          level={level + 1}
          isActive={item.isActive}
          hasSubItems={item.hasSubItems}
          subItems={item.subItems}
          content={item.content}
          targetWordCount={item.targetWordCount}
        />
      ))}
    </>
  );
}

export const DocumentItem = ({
  type = 'chapter',
  label,
  isActive = false,
  level = 0,
  hasSubItems = false,
  subItems = EMPTY_SUB_ITEMS,
  onToggleExpand,
  onDelete,
  onSelect,
  content = '',
  targetWordCount,
  chapters = EMPTY_CHAPTERS,
  ...props
}: DocumentItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(prev => !prev);
    onToggleExpand?.();
  };

  const iconColor = getIconColor(type, content, subItems, chapters, targetWordCount);

  return (
    <SidebarItem
      icon={<DocumentTypeIcon type={type} iconColor={iconColor} />}
      label={label}
      isActive={isActive}
      isExpanded={isExpanded}
      hasChildren={hasSubItems}
      level={level}
      onToggleExpand={handleToggleExpand}
      onDelete={onDelete}
      onSelect={onSelect}
      childItems={<DocumentSubItemsList subItems={subItems} level={level} />}
      {...props}
    />
  );
};
