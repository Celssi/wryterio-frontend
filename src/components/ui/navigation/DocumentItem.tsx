'use client';

import { ChapterStatusIcon } from '@/components/ui/elements/ChapterStatusIcon';
import { SidebarItem, SidebarItemProps } from '@/components/ui/navigation/SidebarItem';
import { useThemeValues } from '@/components/ui/providers';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import { countWords } from '@/utils/wordCountUtils';
import { Book } from 'lucide-react';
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

function getDocumentWordCount(
  type: 'book' | 'chapter',
  content: string,
  subItems: DocumentSubItem[],
  chapters: DocumentSubItem[]
): { wordCount: number; hasContent: boolean } {
  if (type === 'book') {
    const wordCount = chapters.reduce((sum, ch) => sum + countWords(ch.content || ''), 0);
    return { wordCount, hasContent: wordCount > 0 };
  }

  let wordCount = countWords(content || '');
  if (subItems.length > 0) {
    wordCount += calculateTotalWords(subItems);
  }
  return { wordCount, hasContent: !!content || wordCount > 0 };
}

function DocumentTypeIcon({
  type,
  wordCount,
  hasContent,
  targetWordCount,
}: {
  type: 'book' | 'chapter';
  wordCount: number;
  hasContent: boolean;
  targetWordCount?: string | number;
}) {
  const { colorMode } = useThemeValues();
  if (type === 'book') {
    const iconColor = getStatusHexColor(
      wordCount,
      targetWordCount,
      true,
      colorMode === 'dark',
      hasContent
    );
    return <Book size={18} color={iconColor} />;
  }
  return (
    <ChapterStatusIcon
      wordCount={wordCount}
      targetWordCount={targetWordCount}
      hasContent={hasContent}
      size={18}
    />
  );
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

  const { wordCount, hasContent } = getDocumentWordCount(type, content, subItems, chapters);

  return (
    <SidebarItem
      icon={
        <DocumentTypeIcon
          type={type}
          wordCount={wordCount}
          hasContent={hasContent}
          targetWordCount={targetWordCount}
        />
      }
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
