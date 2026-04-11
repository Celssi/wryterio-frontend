'use client';

import { SidebarItem, SidebarItemProps } from '@/components';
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
  chapters?: any[];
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

export const DocumentItem = ({
  type = 'chapter',
  label,
  isActive = false,
  level = 0,
  hasSubItems = false,
  subItems = [],
  onToggleExpand,
  onDelete,
  onSelect,
  content = '',
  targetWordCount,
  chapters = [],
  ...props
}: DocumentItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
    if (onToggleExpand) {
      onToggleExpand();
    }
  };

  const calculateTotalWords = (items: any[] = []) =>
    items.reduce((sum, item) => {
      let s = sum + countWords(item.content || '');
      if (item.subItems?.length) {
        s += calculateTotalWords(item.subItems);
      }
      return s;
    }, 0);

  const getIconColor = () => {
    let wordCount = 0;
    let itemHasContent = false;

    if (type === 'book') {
      wordCount = chapters.reduce((sum, ch) => sum + countWords(ch.content || ''), 0);
      itemHasContent = wordCount > 0;
    } else if (type === 'chapter') {
      wordCount = countWords(content || '');
      if (subItems && subItems.length > 0) {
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
  };

  const renderIcon = () => {
    const iconColor = getIconColor();

    switch (type) {
      case 'book':
        return <Book size={18} color={iconColor} />;
      case 'chapter':
        return <FileText size={18} color={iconColor} />;
      default:
        return <FileText size={18} color={iconColor} />;
    }
  };

  const renderSubItems = () => {
    if (!subItems || subItems.length === 0) return null;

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
            onSelect={() => console.log(`Selected ${item.title}`)}
            onDelete={() => console.log(`Delete ${item.title}`)}
          />
        ))}
      </>
    );
  };

  return (
    <SidebarItem
      icon={renderIcon()}
      label={label}
      isActive={isActive}
      isExpanded={isExpanded}
      hasChildren={hasSubItems}
      level={level}
      onToggleExpand={handleToggleExpand}
      onDelete={onDelete}
      onSelect={onSelect}
      childItems={renderSubItems()}
      {...props}
    />
  );
};
