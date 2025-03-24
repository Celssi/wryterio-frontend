'use client';

import { Button, Input, Textarea, useThemeValues } from '@/components/ui';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { useLocalization } from '@/hooks';
import {
  Badge,
  Box,
  BoxProps,
  createListCollection,
  Field,
  Flex,
  IconButton,
  Portal,
  Select,
  Separator,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { RefObject, useEffect, useRef, useState } from 'react';

interface StoryElement {
  id: string;
  name: string;
  description: string;
  type: 'character' | 'place' | 'item';
}

interface BookMetadataStoryElementsTabProps extends BoxProps {
  storyElements: StoryElement[];
  onAddStoryElementAction: (element: Omit<StoryElement, 'id'>) => void;
  onUpdateStoryElementAction: (id: string, element: Omit<StoryElement, 'id'>) => void;
  onDeleteStoryElementAction: (id: string) => void;
}

export const BookMetadataStoryElementsTab = ({
  storyElements,
  onAddStoryElementAction,
  onUpdateStoryElementAction,
  onDeleteStoryElementAction,
}: BookMetadataStoryElementsTabProps) => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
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
    if (newElement.name.trim() && onAddStoryElementAction) {
      onAddStoryElementAction(newElement);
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
    if (editElement.name.trim() && onUpdateStoryElementAction && selectedElement) {
      onUpdateStoryElementAction(selectedElement.id, editElement);
      setSelectedElement(null);
    }
  };

  return (
    <VStack gap={4} p={4} w="full" alignItems="start">
      <Box w="full" maxW="800px">
        <Field.Root mb={4}>
          <Field.Label>{t('editor.storyElements.addNew')}</Field.Label>
        </Field.Root>
        <Flex gap={4} mb={4}>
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
                    <Select.Content w="200px">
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

          <Input
            label={t('editor.storyElements.name')}
            value={newElement.name}
            onChange={e => setNewElement({ ...newElement, name: e.target.value })}
            placeholder={t('editor.storyElements.namePlaceholder')}
          />
        </Flex>
        <Field.Root>
          <Field.Label>{t('editor.storyElements.description')}</Field.Label>
          <Textarea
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
      </Box>

      <Separator />

      {storyElements.length === 0 ? (
        <Box
          py={6}
          color={colors.mutedTextColor}
          bg={colors.contentBgColor}
          borderRadius="md"
          p={4}
          border="1px dashed"
          borderColor={colors.borderColor}
          w="full"
        >
          <Text>{t('editor.storyElements.empty')}</Text>
        </Box>
      ) : (
        <>
          <Flex mb={4} gap={4} alignItems="center">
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
                w="full"
              >
                <Flex w="full">
                  <Box w="full">
                    <Flex gap={2} mb={2}>
                      <Text fontWeight="bold" color={colors.headingColor}>
                        {element.name}
                      </Text>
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

            <Input
              label={t('editor.storyElements.name')}
              id="editElementName"
              value={editElement.name}
              onChange={e => setEditElement({ ...editElement, name: e.target.value })}
              placeholder={t('editor.storyElements.namePlaceholder')}
            />

            <Field.Root mb={4}>
              <Field.Label htmlFor="editElementDescription">
                {t('editor.storyElements.description')}
              </Field.Label>
              <Textarea
                id="editElementDescription"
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

      {/* Delete Story Element Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!elementToDelete}
        onClose={() => setElementToDelete(null)}
        onConfirm={() => {
          if (onDeleteStoryElementAction && elementToDelete) {
            onDeleteStoryElementAction(elementToDelete.id);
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
};
