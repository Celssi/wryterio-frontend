'use client';

import { Book, File, FileText } from 'lucide-react';
import { useState } from 'react';

import { SidebarItem, SidebarItemProps } from './SidebarItem';

export interface DocumentItemProps extends Omit<SidebarItemProps, 'icon' | 'childItems'> {
  type: 'book' | 'chapter' | 'subchapter';
  hasSubItems?: boolean;
  subItems?: DocumentSubItem[];
}

export interface DocumentSubItem {
  id: string;
  title: string;
  type: 'chapter' | 'subchapter';
  hasSubItems?: boolean;
  subItems?: DocumentSubItem[];
  isActive?: boolean;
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
  ...props
}: DocumentItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
    if (onToggleExpand) {
      onToggleExpand();
    }
  };

  const renderIcon = () => {
    switch (type) {
      case 'book':
        return <Book size={18} />;
      case 'chapter':
        return <FileText size={18} />;
      case 'subchapter':
        return <File size={16} />;
      default:
        return <File size={16} />;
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
