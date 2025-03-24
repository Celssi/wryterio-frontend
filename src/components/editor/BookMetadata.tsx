'use client';

import {
  BookMetadataBasicTab,
  BookMetadataNotesTab,
  BookMetadataStoryElementsTab,
} from '@/components';
import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { Box, BoxProps, Tabs } from '@chakra-ui/react';
import { useState } from 'react';

interface Note {
  id: string;
  content: string;
  createdAt: Date;
}

interface StoryElement {
  id: string;
  name: string;
  description: string;
  type: 'character' | 'place' | 'item';
}

interface BookMetadataProps extends BoxProps {
  title: string;
  author?: string;
  description?: string;
  targetWordCount?: string;
  book: Book;
  onTitleChangeAction: (title: string) => void;
  onAuthorChangeAction: (author: string) => void;
  onDescriptionChangeAction: (description: string) => void;
  onTargetWordCountChangeAction: (targetWordCount: string) => void;
  notes?: Note[];
  storyElements?: StoryElement[];
  onAddNoteAction?: (note: Omit<Note, 'id' | 'createdAt'>) => void;
  onUpdateNoteAction?: (id: string, content: string) => void;
  onDeleteNoteAction?: (id: string) => void;
  onAddStoryElementAction?: (element: Omit<StoryElement, 'id'>) => void;
  onUpdateStoryElementAction?: (id: string, element: Omit<StoryElement, 'id'>) => void;
  onDeleteStoryElementAction?: (id: string) => void;
}

export const BookMetadata = ({
  title,
  author = '',
  description = '',
  targetWordCount = '',
  book,
  onTitleChangeAction,
  onAuthorChangeAction,
  onDescriptionChangeAction,
  onTargetWordCountChangeAction,
  notes = [],
  storyElements = [],
  onAddNoteAction = () => {},
  onUpdateNoteAction = () => {},
  onDeleteNoteAction = () => {},
  onAddStoryElementAction = () => {},
  onUpdateStoryElementAction = () => {},
  onDeleteStoryElementAction = () => {},
  ...props
}: BookMetadataProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Box
      p={{ base: 2, md: 5 }}
      borderBottom="1px"
      borderColor={colors.borderColor}
      borderRadius="sm"
      bg={colors.subHeaderBg}
      position="relative"
      zIndex="3"
      {...props}
    >
      <Tabs.Root
        variant="line"
        value={activeTab.toString()}
        onValueChange={e => setActiveTab(parseInt(e.value))}
        css={{
          background: colors.subHeaderBg,
          borderBottom: '1px',
          borderColor: colors.borderColor,
        }}
      >
        <Tabs.List>
          <Tabs.Trigger
            value="0"
            py={2.5}
            px={{ base: 3, sm: 4 }}
            _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
            _hover={{ color: colors.headingColor }}
          >
            {t('editor.tabs.basicInfo')}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="1"
            py={2.5}
            px={{ base: 3, sm: 4 }}
            _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
            _hover={{ color: colors.headingColor }}
          >
            {t('editor.tabs.notes')}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="2"
            py={2.5}
            px={{ base: 3, sm: 4 }}
            _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
            _hover={{ color: colors.headingColor }}
          >
            {t('editor.tabs.storyElements')}
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="0">
          <BookMetadataBasicTab
            title={title}
            author={author}
            description={description}
            targetWordCount={targetWordCount}
            book={book}
            onTitleChangeAction={onTitleChangeAction}
            onAuthorChangeAction={onAuthorChangeAction}
            onDescriptionChangeAction={onDescriptionChangeAction}
            onTargetWordCountChangeAction={onTargetWordCountChangeAction}
          />
        </Tabs.Content>

        <Tabs.Content value="1">
          <BookMetadataNotesTab
            notes={notes}
            onAddNoteAction={onAddNoteAction}
            onUpdateNoteAction={onUpdateNoteAction}
            onDeleteNoteAction={onDeleteNoteAction}
          />
        </Tabs.Content>

        <Tabs.Content value="2">
          <BookMetadataStoryElementsTab
            storyElements={storyElements}
            onAddStoryElementAction={onAddStoryElementAction}
            onUpdateStoryElementAction={onUpdateStoryElementAction}
            onDeleteStoryElementAction={onDeleteStoryElementAction}
          />
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
};
