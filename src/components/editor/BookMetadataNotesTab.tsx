'use client';

import { Button, MarkdownTextarea, useThemeValues } from '@/components/ui';
import { DialogActionButton, DialogHeader, DialogWrapper } from '@/components/ui/dialog';
import { ConfirmationDialog } from '@/components/ui/feedback';
import { MarkdownRenderer } from '@/components/ui/typography/MarkdownRenderer';
import { useLocalization } from '@/hooks';
import { Note } from '@/models/content';
import { useBookMetadataStore, useBookStateStore } from '@/stores';
import { Box, Field, Flex, IconButton, Text } from '@chakra-ui/react';
import { Timestamp } from 'firebase-admin/firestore';
import { Edit2, Plus, StickyNote, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { RefObject, useRef, useState } from 'react';

import { MetadataSection, MetadataTabLayout } from './MetadataLayout';

const getDateString = (date: Timestamp, locale: string) => {
  const fireBaseTime = new Date(date.seconds * 1000 + date.nanoseconds / 1000000);

  return fireBaseTime.toLocaleDateString(locale, { timeZone: 'UTC' });
};

export const BookMetadataNotesTab = observer(() => {
  const { t, currentLocale } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { currentBook } = useBookStateStore();
  const { addNote, updateNote, deleteNote } = useBookMetadataStore();

  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editNoteContent, setEditNoteContent] = useState('');
  const cancelRef = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;

  if (!currentBook) return null;

  const notes = currentBook.notes || [];

  const handleAddNote = () => {
    if (newNoteContent.trim()) {
      addNote({ content: newNoteContent });
      setNewNoteContent('');
    }
  };

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setEditNoteContent(note.content);
  };

  const handleUpdateNote = () => {
    if (selectedNote && editNoteContent.trim()) {
      updateNote(selectedNote.id, editNoteContent);
      setSelectedNote(null);
    }
  };

  return (
    <MetadataTabLayout>
      <MetadataSection
        maxW="prose"
        icon={StickyNote}
        title={t('editor.tabs.notes')}
        description={t('editor.metadataSections.notesHint')}
      >
        <Field.Root>
          <Field.Label>{t('editor.notes.addNew')}</Field.Label>
          <MarkdownTextarea
            value={newNoteContent}
            onChange={e => setNewNoteContent(e.target.value)}
            placeholder={t('editor.notes.placeholder')}
            minHeight="120px"
          />
        </Field.Root>
        <Button
          onClick={handleAddNote}
          disabled={!newNoteContent.trim()}
          boxShadow={elementStyles.boxShadowLg}
          w={{ base: 'full', md: 'auto' }}
        >
          <Flex align="center" gap={2}>
            <Plus size={16} />
            <Text>{t('editor.notes.addButton')}</Text>
          </Flex>
        </Button>
      </MetadataSection>

      <Box w="full" maxW="prose">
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
            w="full"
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
              bg={colors.editorBgColor}
              mb={3}
              boxShadow={elementStyles.boxShadowSm}
              _hover={{
                borderColor: colors.accentColor,
                boxShadow: elementStyles.boxShadowMd,
              }}
              transition="all 0.2s"
              w="full"
              maxW="prose"
            >
              <Flex justify="space-between" align="start" gap={4}>
                <Box flex="1">
                  <MarkdownRenderer content={note.content} compact />
                </Box>
                <Flex gap={2}>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    color={colors.mutedTextColor}
                    _hover={{ bg: colors.activeItemBg, color: colors.accentColor }}
                    aria-label={t('editor.notes.editNote')}
                    onClick={() => handleSelectNote(note)}
                    p={2}
                    minW="32px"
                    h="32px"
                  >
                    <Edit2 size={16} />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    color={colors.mutedTextColor}
                    _hover={{ bg: colors.deleteButtonHoverBg, color: colors.deleteButtonColor }}
                    aria-label={t('editor.notes.deleteNote')}
                    onClick={() => setNoteToDelete(note)}
                    p={2}
                    minW="32px"
                    h="32px"
                  >
                    <Trash2 size={16} />
                  </IconButton>
                </Flex>
              </Flex>
              {note.createdAt && (
                <Text fontSize="sm" color={colors.mutedTextColor} mt={2} fontStyle="italic">
                  {getDateString(note.createdAt, currentLocale)}
                </Text>
              )}
            </Box>
          ))
        )}
      </Box>

      {/* Edit Note Dialog */}
      {selectedNote && (
        <DialogWrapper
          isOpen={!!selectedNote}
          onClose={() => setSelectedNote(null)}
          maxW="prose"
          size="lg"
        >
          <DialogHeader
            title={t('editor.notes.editNote')}
            onClose={() => setSelectedNote(null)}
            icon={Edit2}
            iconBg="petrol.500"
          />
          <Box p={4}>
            <Field.Root mb={4}>
              <MarkdownTextarea
                value={editNoteContent}
                onChange={e => setEditNoteContent(e.target.value)}
                placeholder={t('editor.notes.placeholder')}
                minHeight="150px"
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

      {/* Delete Note Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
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
    </MetadataTabLayout>
  );
});
