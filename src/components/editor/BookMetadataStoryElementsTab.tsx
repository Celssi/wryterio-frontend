'use client';

import { Button, Input, MarkdownTextarea, useThemeValues } from '@/components/ui';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { useLocalization } from '@/hooks';
import { useBookMetadataStore, useBookStateStore } from '@/stores';
import {
  Badge,
  Box,
  createListCollection,
  Field,
  Flex,
  IconButton,
  Portal,
  Select,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { RefObject, useEffect, useRef, useState } from 'react';

interface StoryElement {
  id: string;
  name: string;
  description: string;
  type: 'character' | 'place' | 'item';
}

export const BookMetadataStoryElementsTab = observer(() => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { currentBook } = useBookStateStore();
  const { addStoryElement, updateStoryElement, deleteStoryElement } = useBookMetadataStore();

  const [selectedElement, setSelectedElement] = useState<StoryElement | null>(null);
  const [elementToDelete, setElementToDelete] = useState<StoryElement | null>(null);
  const [newElement, setNewElement] = useState<Omit<StoryElement, 'id'>>({
    name: '',
    description: '',
    type: 'character',
  });
  const [filterType, setFilterType] = useState<string>('all');
  const [editElement, setEditElement] = useState<Omit<StoryElement, 'id'>>({
    name: '',
    description: '',
    type: 'character',
  });
  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  if (!currentBook) return null;

  const storyElements = currentBook.storyElements || [];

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

  const handleAddStoryElement = () => {
    if (newElement.name.trim()) {
      addStoryElement(newElement);
      setNewElement({ name: '', description: '', type: 'character' });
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
    if (editElement.name.trim() && selectedElement) {
      updateStoryElement(selectedElement.id, editElement);
      setSelectedElement(null);
    }
  };

  // Filter elements based on selected type
  const filteredElements =
    filterType === 'all'
      ? storyElements
      : storyElements.filter(element => element.type === filterType);

  return (
    <VStack gap={4} p={4} w="full" alignItems="start">
      <VStack
        w="full"
        maxW="800px"
        alignItems="start"
        gap={4}
        borderBottom={`1px solid ${colors.borderColor}`}
        pb={8}
      >
        <Field.Root mb={2}>
          <Field.Label>{t('editor.storyElements.addNew')}</Field.Label>
        </Field.Root>
        <Flex gap={4} w="full">
          <Box minWidth="200px">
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
                  bg={colors.inputBg}
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  boxShadow={colors.inputBoxShadow}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focusWithin={{
                    boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                    outline: 'none',
                  }}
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
                    <Select.Content
                      w="200px"
                      bg={colors.contentBgColor}
                      border="1px"
                      borderColor={colors.borderColor}
                      borderRadius="md"
                      boxShadow={elementStyles.boxShadowMd}
                      overflow="hidden"
                    >
                      {elementTypes.items.map(type => (
                        <Select.Item
                          item={type}
                          key={type.value}
                          p="2"
                          _hover={{ bg: colors.textareaHoverBg }}
                        >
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

          <Input
            label={t('editor.storyElements.name')}
            value={newElement.name}
            onChange={e => setNewElement({ ...newElement, name: e.target.value })}
            placeholder={t('editor.storyElements.namePlaceholder')}
          />
        </Flex>
        <Field.Root>
          <Field.Label>{t('editor.storyElements.description')}</Field.Label>
          <MarkdownTextarea
            value={newElement.description}
            onChange={e => setNewElement({ ...newElement, description: e.target.value })}
            placeholder={t('editor.storyElements.descriptionPlaceholder')}
            minHeight="120px"
          />
        </Field.Root>
        <Button onClick={handleAddStoryElement} disabled={!newElement.name.trim()}>
          <Flex gap={2}>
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
      </VStack>

      {storyElements.length > 0 && (
        <Flex my={4} gap={4} alignItems="center" w="full">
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
              bg={colors.inputBg}
              border="1px"
              borderColor={colors.inputBorderColor}
              boxShadow={colors.inputBoxShadow}
              _hover={{ bg: colors.textareaHoverBg }}
              _focusWithin={{
                boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                bg: colors.textareaHoverBg,
                borderColor: colors.inputFocusBorderColor,
                outline: 'none',
              }}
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
                <Select.Content
                  bg={colors.contentBgColor}
                  border="1px"
                  borderColor={colors.borderColor}
                  borderRadius="md"
                  boxShadow={elementStyles.boxShadowMd}
                  overflow="hidden"
                >
                  {filterTypes.items.map(item => (
                    <Select.Item
                      item={item}
                      key={item.value}
                      p="2"
                      _hover={{ bg: colors.textareaHoverBg }}
                    >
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
      )}

      {filteredElements.length === 0 ? (
        <Box
          color={colors.mutedTextColor}
          bg={colors.contentBgColor}
          borderRadius="md"
          p={4}
          border="1px dashed"
          borderColor={colors.borderColor}
          w="full"
        >
          <Text>
            {storyElements.length === 0
              ? t('editor.storyElements.empty')
              : t('editor.storyElements.noMatches')}
          </Text>
        </Box>
      ) : (
        <VStack gap={4} w="full" maxW="800px" alignItems="flex-start">
          {filteredElements.map(element => (
            <Box
              key={element.id}
              p={4}
              border="1px"
              borderColor={colors.borderColor}
              borderRadius="md"
              bg={colors.textareaHoverBg}
              boxShadow={elementStyles.boxShadowSm}
              _hover={{
                borderColor: colors.accentColor,
                boxShadow: elementStyles.boxShadowMd,
              }}
              transition="all 0.2s"
              w="full"
            >
              <Flex justify="space-between" align="start" gap={4}>
                <Box flex="1">
                  <Badge
                    colorScheme={
                      element.type === 'character'
                        ? colors.alertInfoIconColor
                        : element.type === 'place'
                          ? colors.alertSuccessIconColor
                          : colors.alertWarningIconColor
                    }
                    borderRadius="md"
                    px={2}
                    py={1}
                    fontWeight="medium"
                    textTransform="capitalize"
                    border="1px solid"
                    borderColor={
                      element.type === 'character'
                        ? colors.alertInfoBorderColor
                        : element.type === 'place'
                          ? colors.alertSuccessBorderColor
                          : colors.alertWarningBorderColor
                    }
                  >
                    {t(`editor.storyElements.badge.${element.type}`) || element.type}
                  </Badge>
                  <VStack gap={2} mt={4} alignItems="flex-start" w="full">
                    <Text fontWeight="bolder" color={colors.headingColor}>
                      {element.name}
                    </Text>
                    <MarkdownRenderer content={element.description} compact />
                  </VStack>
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
        </VStack>
      )}

      {/* Edit Element Dialog */}
      {selectedElement && (
        <DialogWrapper
          isOpen={!!selectedElement}
          onClose={() => setSelectedElement(null)}
          maxW="600px"
          size="lg"
        >
          <DialogHeader
            title={t('editor.storyElements.editElement')}
            onClose={() => setSelectedElement(null)}
            icon={Edit2}
            iconBg="blue.500"
          />
          <Box p={4}>
            <Field.Root mb={4}>
              <Field.Label>{t('editor.storyElements.type')}</Field.Label>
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
                  bg={colors.inputBg}
                  border="1px"
                  borderColor={colors.inputBorderColor}
                  boxShadow={colors.inputBoxShadow}
                  _hover={{ bg: colors.textareaHoverBg }}
                  _focusWithin={{
                    boxShadow: `0 0 0 2px ${colors.inputOutlineColor}`,
                    bg: colors.textareaHoverBg,
                    borderColor: colors.inputFocusBorderColor,
                    outline: 'none',
                  }}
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
                      {t(`editor.storyElements.${editElement.type}`) || editElement.type}
                    </Select.ValueText>
                  </Select.Trigger>
                  <Select.IndicatorGroup p="2" pl={{ base: 1.5, md: 3 }}>
                    <Select.Indicator />
                  </Select.IndicatorGroup>
                </Select.Control>
                <Portal>
                  <Select.Positioner style={{ zIndex: 2000 }}>
                    <Select.Content
                      w="200px"
                      bg={colors.contentBgColor}
                      border="1px"
                      borderColor={colors.borderColor}
                      borderRadius="md"
                      boxShadow={elementStyles.boxShadowMd}
                      overflow="hidden"
                    >
                      {elementTypes.items.map(type => (
                        <Select.Item
                          item={type}
                          key={type.value}
                          p="2"
                          _hover={{ bg: colors.textareaHoverBg }}
                        >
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
              <Field.Label>{t('editor.storyElements.name')}</Field.Label>
              <Input
                value={editElement.name}
                onChange={e => setEditElement({ ...editElement, name: e.target.value })}
                placeholder={t('editor.storyElements.namePlaceholder')}
              />
            </Field.Root>

            <Field.Root mb={4}>
              <Field.Label>{t('editor.storyElements.description')}</Field.Label>
              <MarkdownTextarea
                value={editElement.description}
                onChange={e => setEditElement({ ...editElement, description: e.target.value })}
                placeholder={t('editor.storyElements.descriptionPlaceholder')}
                minHeight="150px"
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

      {/* Delete Element Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!elementToDelete}
        onClose={() => setElementToDelete(null)}
        onConfirm={() => {
          if (elementToDelete) {
            deleteStoryElement(elementToDelete.id);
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
    </VStack>
  );
});
