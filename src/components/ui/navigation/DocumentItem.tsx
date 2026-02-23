'use client';

import { SidebarItem, SidebarItemProps } from '@/components';
import { getStatusHexColor } from '@/utils/statusColorUtils';
import { countWords } from '@/utils/wordCountUtils';
import { Book, File, FileText } from 'lucide-react';
import { useState } from 'react';

export interface DocumentItemProps extends Omit<SidebarItemProps, 'icon' | 'childItems'> {
  type: 'book' | 'chapter' | 'subchapter';
  hasSubItems?: boolean;
  subItems?: DocumentSubItem[];
  content?: string;
  targetWordCount?: string | number;
  // For book items to calculate total word count across chapters and subchapters
  chapters?: any[];
  // For chapter items that might have subchapters
  subchapters?: any[];
}

export interface DocumentSubItem {
  id: string;
  title: string;
  type: 'chapter' | 'subchapter';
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
  subchapters = [],
  ...props
}: DocumentItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
    if (onToggleExpand) {
      onToggleExpand();
    }
  };

  // Calculate total word count for books by recursively counting words in chapters and subchapters
  const calculateTotalWords = (items: any[] = []) => {
    let total = 0;

    const countItemWords = (item: any) => {
      // Count words in this item
      total += countWords(item.content || '');

      // Recursively count words in subchapters/subitems
      if (item.subchapters && item.subchapters.length > 0) {
        item.subchapters.forEach(countItemWords);
      }
      if (item.subItems && item.subItems.length > 0) {
        item.subItems.forEach(countItemWords);
      }
    };

    items.forEach(countItemWords);
    return total;
  };

  const getIconColor = () => {
    let wordCount = 0;
    let itemHasContent = false;

    if (type === 'book') {
      wordCount = calculateTotalWords(chapters);
      itemHasContent = wordCount > 0;
    } else if (type === 'chapter') {
      // First add the chapter's own content
      wordCount = countWords(content || '');

      // Then add content from subchapters if they exist
      if (subItems && subItems.length > 0) {
        wordCount += calculateTotalWords(subItems);
      }

      // Also check for subchapters property which might be used instead of subItems
      if (subchapters && subchapters.length > 0) {
        wordCount += calculateTotalWords(subchapters);
      }

      itemHasContent = !!content || wordCount > 0;
    } else if (type === 'subchapter') {
      wordCount = countWords(content || '');
      itemHasContent = !!content;
    }

    // Return hex color based on status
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
      case 'subchapter':
        return <File size={16} color={iconColor} />;
      default:
        return <File size={16} color={iconColor} />;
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
