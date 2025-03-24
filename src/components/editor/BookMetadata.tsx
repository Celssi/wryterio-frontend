'use client';

import { Button, useThemeValues } from '@/components/ui';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { useLocalization } from '@/hooks';
import { Book } from '@/models';
import { getWordCountStatusColor } from '@/utils/statusColorUtils';
import { countBookWords } from '@/utils/wordCountUtils';
import {
  Badge,
  Box,
  BoxProps,
  createListCollection,
  Field,
  Flex,
  IconButton,
  Input,
  Portal,
  Select,
  Separator,
  Tabs,
  Text,
  Textarea,
} from '@chakra-ui/react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { RefObject, useEffect, useRef, useState } from 'react';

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
  onTitleChange: (title: string) => void;
  onAuthorChange: (author: string) => void;
  onDescriptionChange: (description: string) => void;
  onTargetWordCountChange: (targetWordCount: string) => void;
  notes?: Note[];
  storyElements?: StoryElement[];
  onAddNote?: (note: Omit<Note, 'id' | 'createdAt'>) => void;
  onUpdateNote?: (id: string, content: string) => void;
  onDeleteNote?: (id: string) => void;
  onAddStoryElement?: (element: Omit<StoryElement, 'id'>) => void;
  onUpdateStoryElement?: (id: string, element: Omit<StoryElement, 'id'>) => void;
  onDeleteStoryElement?: (id: string) => void;
}

export const BookMetadata = ({
  title,
  author = '',
  description = '',
  targetWordCount = '',
  book,
  onTitleChange,
  onAuthorChange,
  onDescriptionChange,
  onTargetWordCountChange,
  notes = [],
  storyElements = [],
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddStoryElement,
  onUpdateStoryElement,
  onDeleteStoryElement,
  ...props
}: BookMetadataProps) => {
  const { t } = useLocalization();
  const { colors, elementStyles, animations } = useThemeValues();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [selectedElement, setSelectedElement] = useState<StoryElement | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [elementToDelete, setElementToDelete] = useState<StoryElement | null>(null);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newElement, setNewElement] = useState<Omit<StoryElement, 'id'>>({
    name: '',
    description: '',
    type: 'character',
  });
  const [activeTab, setActiveTab] = useState(0);
  const [editNoteContent, setEditNoteContent] = useState('');
  const [editElement, setEditElement] = useState<Omit<StoryElement, 'id'>>({
    name: '',
    description: '',
    type: 'character',
  });
  const [filterType, setFilterType] = useState<string>('all');
  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  // Calculate total word count for the book
  const totalWordCount = countBookWords(book.chapters);

  // Calculate percentage for progress bar
  const targetCount = parseInt(targetWordCount, 10);
  const progressPercentage =
    !isNaN(targetCount) && targetCount > 0
      ? Math.min(100, Math.round((totalWordCount / targetCount) * 100))
      : 0;

  // Get color for word count status
  const wordCountColor = getWordCountStatusColor(
    totalWordCount,
    targetWordCount,
    colors.activeTabColor
  );

  // Create collection for element types
  const elementTypes = createListCollection({
    items: [
      { label: 'Character', value: 'character' },
      { label: 'Place', value: 'place' },
      { label: 'Item', value: 'item' },
    ],
  });

  // Create collection for filter types
  const filterTypes = createListCollection({
    items: [
      { label: 'All', value: 'all' },
      { label: 'Character', value: 'character' },
      { label: 'Place', value: 'place' },
      { label: 'Item', value: 'item' },
    ],
  });

  const handleAddNote = () => {
    if (newNoteContent.trim() && onAddNote) {
      onAddNote({ content: newNoteContent });
      setNewNoteContent('');
    }
  };

  const handleAddStoryElement = () => {
    if (newElement.name.trim() && onAddStoryElement) {
      onAddStoryElement(newElement);
      setNewElement({ name: '', description: '', type: 'character' });
    }
  };

  // Set edit content when a note is selected
  useEffect(() => {
    if (selectedNote) {
      setEditNoteContent(selectedNote.content);
    }
  }, [selectedNote]);

  const handleUpdateNote = () => {
    if (selectedNote && editNoteContent.trim() && onUpdateNote) {
      onUpdateNote(selectedNote.id, editNoteContent);
      setSelectedNote(null);
    }
  };

  // Set edit element content when an element is selected
  useEffect(() => {
    if (selectedElement) {
      setEditElement({
        name: selectedElement.name,
        description: selectedElement.description,
        type: selectedElement.type,
      });
    }
  }, [selectedElement]);

  const handleUpdateElement = () => {
    if (editElement.name.trim() && onUpdateStoryElement && selectedElement) {
      onUpdateStoryElement(selectedElement.id, editElement);
      setSelectedElement(null);
    }
  };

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
          <Flex gap={4} flexDirection="column" p={4}>
            <Field.Root>
              <Field.Label>{t('editor.placeholders.bookTitle')}</Field.Label>
              <Input
                value={title}
                onChange={e => onTitleChange(e.target.value)}
                placeholder={t('editor.placeholders.bookTitle')}
                fontWeight="semibold"
                fontSize="md"
                w="full"
                p={{ base: 1, md: 2.5 }}
                pl={{ base: 1.5, md: 3 }}
                border="1px"
                borderColor={colors.inputBorderColor}
                boxShadow={colors.inputBoxShadow}
                _hover={{ bg: colors.textareaHoverBg }}
                _focus={{
                  boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                  bg: colors.textareaHoverBg,
                  borderColor: colors.inputFocusBorderColor,
                  outline: 'none',
                }}
                _placeholder={{
                  color: colors.inputPlaceholderColor,
                  opacity: 0.8,
                }}
                borderRadius="md"
                color={colors.headingColor}
                textOverflow="ellipsis"
                whiteSpace="nowrap"
              />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t('editor.placeholders.bookAuthor')}</Field.Label>
              <Input
                value={author}
                onChange={e => onAuthorChange(e.target.value)}
                placeholder={t('editor.placeholders.bookAuthor')}
                fontWeight="medium"
                fontSize="md"
                w="full"
                p={{ base: 1, md: 2.5 }}
                pl={{ base: 1.5, md: 3 }}
                border="1px"
                borderColor={colors.inputBorderColor}
                boxShadow={colors.inputBoxShadow}
                _hover={{ bg: colors.textareaHoverBg }}
                _focus={{
                  boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                  bg: colors.textareaHoverBg,
                  borderColor: colors.inputFocusBorderColor,
                  outline: 'none',
                }}
                _placeholder={{
                  color: colors.inputPlaceholderColor,
                  opacity: 0.8,
                }}
                borderRadius="md"
                color={colors.headingColor}
                textOverflow="ellipsis"
                whiteSpace="nowrap"
              />
            </Field.Root>

            <Field.Root>
              <Field.Label>{t('editor.placeholders.bookDescription')}</Field.Label>
              <Textarea
                value={description}
                onChange={e => onDescriptionChange(e.target.value)}
                placeholder={t('editor.placeholders.bookDescription')}
                fontWeight="normal"
                fontSize="md"
                w="full"
                p={{ base: 1, md: 2.5 }}
                pl={{ base: 1.5, md: 3 }}
                border="1px"
                borderColor={colors.inputBorderColor}
                boxShadow={colors.inputBoxShadow}
                _hover={{ bg: colors.textareaHoverBg }}
                _focus={{
                  boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                  bg: colors.textareaHoverBg,
                  borderColor: colors.inputFocusBorderColor,
                  outline: 'none',
                }}
                _placeholder={{
                  color: colors.inputPlaceholderColor,
                  opacity: 0.8,
                }}
                borderRadius="md"
                color={colors.textColor}
                minHeight="120px"
                resize="vertical"
              />
            </Field.Root>

            <Separator />

            <Flex gap={4} flexDirection={{ base: 'column', md: 'row' }}>
              <Field.Root flex="1">
                <Field.Label>{t('editor.placeholders.targetWordCount')}</Field.Label>
                <Input
                  value={targetWordCount}
                  onChange={e => onTargetWordCountChange(e.target.value)}
                  placeholder={t('editor.placeholders.targetWordCount')}
                  fontWeight="medium"
                  fontSize="md"
                  p={{ base: 1, md: 2.5 }}
                  pl={{ base: 1.5, md: 3 }}
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  boxShadow={colors.inputBoxShadow}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focus={{
                    boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                    outline: 'none',
                  }}
                  _placeholder={{
                    color: colors.inputPlaceholderColor,
                    opacity: 0.8,
                  }}
                  borderRadius="md"
                  color={colors.headingColor}
                  textOverflow="ellipsis"
                  type="number"
                />
              </Field.Root>

              <Field.Root flex="1">
                <Field.Label mb={2}>{t('editor.bookWordCount')}</Field.Label>
                <Text fontWeight="bold" color={wordCountColor}>
                  {totalWordCount.toLocaleString()}
                </Text>
              </Field.Root>
            </Flex>

            {targetWordCount && !isNaN(targetCount) && targetCount > 0 && (
              <Box mt={1} mb={3}>
                <Box
                  width="100%"
                  height="8px"
                  bg={colors.wordCountBg}
                  borderRadius="full"
                  overflow="hidden"
                >
                  <Box
                    width={`${progressPercentage}%`}
                    height="100%"
                    bg={
                      progressPercentage >= 100
                        ? 'green.500'
                        : progressPercentage >= 75
                          ? 'teal.500'
                          : progressPercentage >= 50
                            ? 'blue.500'
                            : progressPercentage >= 25
                              ? 'yellow.500'
                              : 'red.500'
                    }
                    transition="width 0.5s ease-in-out"
                  />
                </Box>

                <Text fontSize="sm" color={colors.mutedTextColor} mt={2}>
                  {progressPercentage}% {t('editor.complete')}
                </Text>
              </Box>
            )}
          </Flex>
        </Tabs.Content>
        <Tabs.Content value="1">
          <Flex gap={4} flexDirection="column" p={4}>
            <Box>
              <Field.Root>
                <Field.Label>{t('editor.notes.addNew')}</Field.Label>
                <Textarea
                  value={newNoteContent}
                  onChange={e => setNewNoteContent(e.target.value)}
                  placeholder={t('editor.notes.placeholder')}
                  fontWeight="normal"
                  fontSize="md"
                  w="full"
                  p={{ base: 1, md: 2.5 }}
                  pl={{ base: 1.5, md: 3 }}
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  boxShadow={colors.inputBoxShadow}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focus={{
                    boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                    outline: 'none',
                  }}
                  _placeholder={{
                    color: colors.inputPlaceholderColor,
                    opacity: 0.8,
                  }}
                  borderRadius="md"
                  color={colors.textColor}
                  minHeight="120px"
                  resize="vertical"
                  mb={4}
                />
              </Field.Root>
              <Button
                onClick={handleAddNote}
                disabled={!newNoteContent.trim()}
                boxShadow={elementStyles.boxShadowLg}
              >
                <Flex align="center" gap={2}>
                  <Plus size={16} />
                  <Text>{t('editor.notes.addButton')}</Text>
                </Flex>
              </Button>
            </Box>

            <Separator />

            {notes.length === 0 ? (
              <Box
                textAlign="center"
                py={6}
                color={colors.mutedTextColor}
                bg={colors.contentBgColor}
                borderRadius="md"
                p={4}
                border="1px dashed"
                borderColor={colors.borderColor}
              >
                <Text>{t('editor.notes.empty')}</Text>
              </Box>
            ) : (
              notes.map(note => (
                <Box
                  key={note.id}
                  p={4}
                  border="1px"
                  borderColor={colors.borderColor}
                  borderRadius="md"
                  bg={colors.textareaHoverBg}
                  mb={3}
                  boxShadow={elementStyles.boxShadowSm}
                  _hover={{
                    borderColor: colors.accentColor,
                    boxShadow: elementStyles.boxShadowMd,
                  }}
                  transition="all 0.2s"
                >
                  <Flex justify="space-between" align="start">
                    <Text flex="1" color={colors.textColor}>
                      {note.content}
                    </Text>
                    <Flex gap={2}>
                      <IconButton
                        size="sm"
                        bg={colors.dialogPrimaryBg}
                        color="white"
                        _hover={{ bg: colors.dialogPrimaryHoverBg }}
                        _active={{ bg: colors.dialogPrimaryActiveBg }}
                        boxShadow={colors.dialogPrimaryBoxShadow}
                        onClick={() => setSelectedNote(note)}
                        p={2}
                        minW="32px"
                        h="32px"
                      >
                        <Edit2 size={16} />
                      </IconButton>
                      <IconButton
                        size="sm"
                        bg={colors.dialogDangerBg}
                        color="white"
                        _hover={{ bg: colors.dialogDangerHoverBg }}
                        _active={{ bg: colors.dialogDangerActiveBg }}
                        boxShadow={colors.dialogDangerBoxShadow}
                        onClick={() => setNoteToDelete(note)}
                        p={2}
                        minW="32px"
                        h="32px"
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </Flex>
                  </Flex>
                  <Text fontSize="sm" color={colors.mutedTextColor} mt={2} fontStyle="italic">
                    {note.createdAt instanceof Date
                      ? note.createdAt.toLocaleDateString()
                      : typeof note.createdAt === 'string'
                        ? new Date(note.createdAt).toLocaleDateString()
                        : typeof note.createdAt === 'object' &&
                            note.createdAt !== null &&
                            'seconds' in (note.createdAt as { seconds: number })
                          ? new Date(
                              (note.createdAt as { seconds: number }).seconds * 1000
                            ).toLocaleDateString()
                          : typeof note.createdAt === 'number'
                            ? new Date(note.createdAt).toLocaleDateString()
                            : 'Date not available'}
                  </Text>
                </Box>
              ))
            )}
          </Flex>
        </Tabs.Content>
        <Tabs.Content value="2">
          <Flex gap={4} flexDirection="column" p={4}>
            <Box>
              <Field.Root>
                <Field.Label>{t('editor.storyElements.addNew')}</Field.Label>
              </Field.Root>
              <Flex gap={4} mb={4}>
                <Box flex="1">
                  <Field.Root>
                    <Field.Label>{t('editor.storyElements.type')}</Field.Label>
                    <Select.Root
                      collection={elementTypes}
                      size="md"
                      value={[newElement.type]}
                      onValueChange={e =>
                        setNewElement({
                          ...newElement,
                          type: e.value[0] as StoryElement['type'],
                        })
                      }
                    >
                      <Select.HiddenSelect />
                      <Select.Control
                        w="full"
                        border="1px"
                        borderColor={colors.inputBorderColor}
                        boxShadow={colors.inputBoxShadow}
                        _hover={{ bg: colors.textareaHoverBg }}
                        borderRadius="md"
                        fontSize="md"
                        fontWeight="medium"
                      >
                        <Select.Trigger>
                          <Select.ValueText
                            p="2"
                            color={colors.textColor}
                            _placeholder={{
                              color: colors.inputPlaceholderColor,
                              opacity: 0.8,
                            }}
                          >
                            {t(`editor.storyElements.${newElement.type}`) || newElement.type}
                          </Select.ValueText>
                        </Select.Trigger>
                        <Select.IndicatorGroup p="2" pl={{ base: 1.5, md: 3 }}>
                          <Select.Indicator />
                        </Select.IndicatorGroup>
                      </Select.Control>
                      <Portal>
                        <Select.Positioner style={{ zIndex: 2000 }}>
                          <Select.Content w="300px">
                            {elementTypes.items.map(type => (
                              <Select.Item item={type} key={type.value} p="2">
                                {t(`editor.storyElements.${type.value}`) || type.label}
                                <Select.ItemIndicator />
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Positioner>
                      </Portal>
                    </Select.Root>
                  </Field.Root>
                </Box>
                <Box flex="2">
                  <Field.Root>
                    <Field.Label>{t('editor.storyElements.name')}</Field.Label>
                    <Input
                      value={newElement.name}
                      onChange={e => setNewElement({ ...newElement, name: e.target.value })}
                      placeholder={t('editor.storyElements.namePlaceholder')}
                      fontWeight="medium"
                      fontSize="md"
                      w="full"
                      p={{ base: 1, md: 2.5 }}
                      pl={{ base: 1.5, md: 3 }}
                      border="1px"
                      borderColor={colors.inputBorderColor}
                      boxShadow={colors.inputBoxShadow}
                      _hover={{ bg: colors.textareaHoverBg }}
                      _focus={{
                        boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                        bg: colors.textareaHoverBg,
                        borderColor: colors.inputFocusBorderColor,
                        outline: 'none',
                      }}
                      _placeholder={{
                        color: colors.inputPlaceholderColor,
                        opacity: 0.8,
                      }}
                      borderRadius="md"
                      color={colors.headingColor}
                    />
                  </Field.Root>
                </Box>
              </Flex>
              <Field.Root>
                <Field.Label>{t('editor.storyElements.description')}</Field.Label>
                <Textarea
                  value={newElement.description}
                  onChange={e => setNewElement({ ...newElement, description: e.target.value })}
                  placeholder={t('editor.storyElements.descriptionPlaceholder')}
                  fontWeight="normal"
                  fontSize="md"
                  w="full"
                  p={{ base: 1, md: 2.5 }}
                  pl={{ base: 1.5, md: 3 }}
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  boxShadow={colors.inputBoxShadow}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focus={{
                    boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                    outline: 'none',
                  }}
                  _placeholder={{
                    color: colors.inputPlaceholderColor,
                    opacity: 0.8,
                  }}
                  borderRadius="md"
                  color={colors.textColor}
                  minHeight="120px"
                  resize="vertical"
                  mb={4}
                />
              </Field.Root>
              <Button onClick={handleAddStoryElement} disabled={!newElement.name.trim()}>
                <Flex align="center" gap={2}>
                  <Plus size={16} />
                  <Text>
                    {newElement.type === 'character'
                      ? t('editor.storyElements.addCharacter')
                      : newElement.type === 'place'
                        ? t('editor.storyElements.addPlace')
                        : t('editor.storyElements.addItem')}
                  </Text>
                </Flex>
              </Button>
            </Box>

            <Separator />

            {storyElements.length === 0 ? (
              <Box
                textAlign="center"
                py={6}
                color={colors.mutedTextColor}
                bg={colors.contentBgColor}
                borderRadius="md"
                p={4}
                border="1px dashed"
                borderColor={colors.borderColor}
              >
                <Text>{t('editor.storyElements.empty')}</Text>
              </Box>
            ) : (
              <>
                <Flex mb={4} gap={4} align="center" justify="space-between">
                  <Text fontWeight="medium">{t('editor.storyElements.filterBy')}:</Text>
                  <Select.Root
                    collection={filterTypes}
                    value={[filterType]}
                    onValueChange={e => setFilterType(e.value[0])}
                    size="sm"
                  >
                    <Select.HiddenSelect />
                    <Select.Control
                      w={{ base: 'full', md: '200px' }}
                      border="1px"
                      borderColor={colors.inputBorderColor}
                      boxShadow={colors.inputBoxShadow}
                      _hover={{ bg: colors.textareaHoverBg }}
                      borderRadius="md"
                      fontSize="sm"
                      fontWeight="medium"
                    >
                      <Select.Trigger>
                        <Select.ValueText p="2" color={colors.textColor}>
                          {filterType === 'all'
                            ? t('editor.storyElements.all')
                            : t(`editor.storyElements.${filterType}`) || filterType}
                        </Select.ValueText>
                      </Select.Trigger>
                      <Select.IndicatorGroup p="2">
                        <Select.Indicator />
                      </Select.IndicatorGroup>
                    </Select.Control>
                    <Portal>
                      <Select.Positioner style={{ zIndex: 2000 }}>
                        <Select.Content>
                          {filterTypes.items.map(item => (
                            <Select.Item item={item} key={item.value} p="2">
                              {item.value === 'all'
                                ? t('editor.storyElements.all')
                                : t(`editor.storyElements.${item.value}`) || item.label}
                              <Select.ItemIndicator />
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                </Flex>
                {storyElements
                  .filter(element => filterType === 'all' || element.type === filterType)
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map(element => (
                    <Box
                      key={element.id}
                      p={4}
                      border="1px"
                      borderColor={colors.borderColor}
                      borderRadius="md"
                      bg={colors.textareaHoverBg}
                      mb={3}
                      boxShadow={elementStyles.boxShadowSm}
                      _hover={{
                        borderColor: colors.accentColor,
                        boxShadow: elementStyles.boxShadowMd,
                      }}
                      transition="all 0.2s"
                    >
                      <Flex justify="space-between" align="start">
                        <Box flex="1">
                          <Flex align="center" gap={2} mb={2}>
                            <Text fontWeight="bold" color={colors.headingColor}>
                              {element.name}
                            </Text>
                            <Badge
                              colorScheme={
                                element.type === 'character'
                                  ? 'blue'
                                  : element.type === 'place'
                                    ? 'green'
                                    : 'purple'
                              }
                              borderRadius="md"
                              px={2}
                              py={1}
                              fontWeight="medium"
                              textTransform="capitalize"
                              border="1px solid"
                              borderColor={
                                element.type === 'character'
                                  ? 'blue.300'
                                  : element.type === 'place'
                                    ? 'green.300'
                                    : 'purple.300'
                              }
                            >
                              {t(`editor.storyElements.badge.${element.type}`) || element.type}
                            </Badge>
                          </Flex>
                          <Text color={colors.textColor}>{element.description}</Text>
                        </Box>
                        <Flex gap={2}>
                          <IconButton
                            size="sm"
                            bg={colors.dialogPrimaryBg}
                            color="white"
                            _hover={{ bg: colors.dialogPrimaryHoverBg }}
                            _active={{ bg: colors.dialogPrimaryActiveBg }}
                            boxShadow={colors.dialogPrimaryBoxShadow}
                            onClick={() => setSelectedElement(element)}
                            p={2}
                            minW="32px"
                            h="32px"
                          >
                            <Edit2 size={16} />
                          </IconButton>
                          <IconButton
                            size="sm"
                            bg={colors.dialogDangerBg}
                            color="white"
                            _hover={{ bg: colors.dialogDangerHoverBg }}
                            _active={{ bg: colors.dialogDangerActiveBg }}
                            boxShadow={colors.dialogDangerBoxShadow}
                            onClick={() => setElementToDelete(element)}
                            p={2}
                            minW="32px"
                            h="32px"
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Flex>
                      </Flex>
                    </Box>
                  ))}
              </>
            )}
          </Flex>
        </Tabs.Content>
      </Tabs.Root>

      {/* Edit Note Dialog */}
      {selectedNote && (
        <DialogWrapper
          isOpen={!!selectedNote}
          onClose={() => setSelectedNote(null)}
          maxW="600px"
          size="lg"
        >
          <DialogHeader
            title={t('editor.notes.editNote')}
            onClose={() => setSelectedNote(null)}
            icon={Edit2}
            iconBg="blue.500"
          />
          <Box p={4}>
            <Field.Root mb={4}>
              <Textarea
                value={editNoteContent}
                onChange={e => setEditNoteContent(e.target.value)}
                placeholder={t('editor.notes.placeholder')}
                minH="150px"
                bg={colors.inputBg}
                borderColor={colors.borderColor}
                boxShadow={colors.inputBoxShadow}
                _hover={{ bg: colors.textareaHoverBg }}
                _focus={{
                  boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                  bg: colors.textareaHoverBg,
                  borderColor: colors.inputFocusBorderColor,
                  outline: 'none',
                }}
                _placeholder={{
                  color: colors.inputPlaceholderColor,
                  opacity: 0.8,
                }}
                borderRadius="md"
                p={{ base: 2, md: 3 }}
              />
            </Field.Root>
            <Flex justify="flex-end" gap={2}>
              <DialogActionButton variant="secondary" onClick={() => setSelectedNote(null)}>
                {t('editor.dialogs.cancel')}
              </DialogActionButton>
              <DialogActionButton
                variant="primary"
                onClick={handleUpdateNote}
                disabled={!editNoteContent.trim()}
              >
                {t('editor.dialogs.confirm')}
              </DialogActionButton>
            </Flex>
          </Box>
        </DialogWrapper>
      )}

      {/* Edit Story Element Dialog */}
      {selectedElement && (
        <DialogWrapper
          isOpen={!!selectedElement}
          onClose={() => setSelectedElement(null)}
          size="lg"
          maxW="600px"
        >
          <DialogHeader
            title={t('editor.storyElements.editElement')}
            onClose={() => setSelectedElement(null)}
            icon={Edit2}
            iconBg={
              selectedElement.type === 'character'
                ? 'blue.500'
                : selectedElement.type === 'place'
                  ? 'green.500'
                  : 'purple.500'
            }
          />
          <Box p={4}>
            <Field.Root mb={4}>
              <Field.Label htmlFor="editElementType">{t('editor.storyElements.type')}</Field.Label>
              <Select.Root
                collection={elementTypes}
                size="md"
                value={[editElement.type]}
                onValueChange={e =>
                  setEditElement({
                    ...editElement,
                    type: e.value[0] as StoryElement['type'],
                  })
                }
              >
                <Select.HiddenSelect />
                <Select.Control
                  w="full"
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  boxShadow={colors.inputBoxShadow}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focus={{
                    boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                    outline: 'none',
                  }}
                  borderRadius="md"
                  fontSize="md"
                  fontWeight="medium"
                  bg={colors.inputBg}
                >
                  <Select.Trigger>
                    <Select.ValueText
                      p="2"
                      color={colors.textColor}
                      _placeholder={{
                        color: colors.inputPlaceholderColor,
                        opacity: 0.8,
                      }}
                    >
                      {t(`editor.storyElements.${editElement.type}`) || editElement.type}
                    </Select.ValueText>
                  </Select.Trigger>
                  <Select.IndicatorGroup p="2" pl={{ base: 1.5, md: 3 }}>
                    <Select.Indicator />
                  </Select.IndicatorGroup>
                </Select.Control>
                <Portal>
                  <Select.Positioner style={{ zIndex: 2000 }}>
                    <Select.Content w="300px">
                      {elementTypes.items.map(type => (
                        <Select.Item item={type} key={type.value} p="2">
                          {t(`editor.storyElements.${type.value}`) || type.label}
                          <Select.ItemIndicator />
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Positioner>
                </Portal>
              </Select.Root>
            </Field.Root>
            <Field.Root mb={4}>
              <Field.Label htmlFor="editElementName">{t('editor.storyElements.name')}</Field.Label>
              <Input
                id="editElementName"
                value={editElement.name}
                onChange={e => setEditElement({ ...editElement, name: e.target.value })}
                placeholder={t('editor.storyElements.namePlaceholder')}
                bg={colors.inputBg}
                borderColor={colors.borderColor}
                boxShadow={colors.inputBoxShadow}
                p={{ base: 1, md: 2.5 }}
                pl={{ base: 1.5, md: 3 }}
                _hover={{ bg: colors.textareaHoverBg }}
                _focus={{
                  boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                  bg: colors.textareaHoverBg,
                  borderColor: colors.inputFocusBorderColor,
                  outline: 'none',
                }}
                _placeholder={{
                  color: colors.inputPlaceholderColor,
                  opacity: 0.8,
                }}
                borderRadius="md"
              />
            </Field.Root>
            <Field.Root mb={4}>
              <Field.Label htmlFor="editElementDescription">
                {t('editor.storyElements.description')}
              </Field.Label>
              <Textarea
                id="editElementDescription"
                value={editElement.description}
                onChange={e => setEditElement({ ...editElement, description: e.target.value })}
                placeholder={t('editor.storyElements.descriptionPlaceholder')}
                minH="150px"
                bg={colors.inputBg}
                borderColor={colors.borderColor}
                boxShadow={colors.inputBoxShadow}
                _hover={{ bg: colors.textareaHoverBg }}
                _focus={{
                  boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                  bg: colors.textareaHoverBg,
                  borderColor: colors.inputFocusBorderColor,
                  outline: 'none',
                }}
                _placeholder={{
                  color: colors.inputPlaceholderColor,
                  opacity: 0.8,
                }}
                p={{ base: 2, md: 3 }}
                borderRadius="md"
              />
            </Field.Root>
            <Flex justify="flex-end" gap={2}>
              <DialogActionButton variant="secondary" onClick={() => setSelectedElement(null)}>
                {t('editor.dialogs.cancel')}
              </DialogActionButton>
              <DialogActionButton
                variant="primary"
                onClick={handleUpdateElement}
                disabled={!editElement.name.trim()}
              >
                {t('editor.dialogs.confirm')}
              </DialogActionButton>
            </Flex>
          </Box>
        </DialogWrapper>
      )}

      {/* Delete Note Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (onDeleteNote && noteToDelete) {
            onDeleteNote(noteToDelete.id);
          }
          setNoteToDelete(null);
        }}
        title={t('editor.notes.deleteNote')}
        message={t('editor.notes.deleteConfirmation')}
        confirmButtonText={t('editor.dialogs.delete')}
        cancelRef={cancelRef}
        isDestructive={true}
        additionalMessage={t('editor.dialogs.noUndo')}
      />

      {/* Delete Story Element Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!elementToDelete}
        onClose={() => setElementToDelete(null)}
        onConfirm={() => {
          if (onDeleteStoryElement && elementToDelete) {
            onDeleteStoryElement(elementToDelete.id);
          }
          setElementToDelete(null);
        }}
        title={t('editor.storyElements.deleteElement')}
        message={t('editor.storyElements.deleteConfirmation')}
        confirmButtonText={t('editor.dialogs.delete')}
        cancelRef={cancelRef}
        isDestructive={true}
        additionalMessage={t('editor.dialogs.noUndo')}
      />
    </Box>
  );
};
