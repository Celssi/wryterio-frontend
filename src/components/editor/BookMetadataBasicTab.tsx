'use client';

import { Button, Input, MarkdownTextarea, Textarea, useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { BookLanguage } from '@/models';
import { auth } from '@/services';
import { useBookOperationsStore, useBookStateStore } from '@/stores';
import { getWordCountStatusColor } from '@/utils/statusColorUtils';
import { countBookWords } from '@/utils/wordCountUtils';
import {
  Box,
  createListCollection,
  Field,
  Flex,
  Grid,
  Image,
  Portal,
  Select,
  Text,
  VStack,
} from '@chakra-ui/react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react';
import { useRef, useState } from 'react';

type ThemeColors = ReturnType<typeof useThemeValues>['colors'];
type ThemeElementStyles = ReturnType<typeof useThemeValues>['elementStyles'];

function bookProgress(totalWordCount: number, targetWordCount: string | undefined) {
  const targetCount = Number.parseInt(targetWordCount || '0', 10);
  if (Number.isNaN(targetCount) || targetCount <= 0) {
    return { targetCount: 0, progressPercentage: 0, showBar: false };
  }

  return {
    targetCount,
    progressPercentage: Math.min(100, Math.round((totalWordCount / targetCount) * 100)),
    showBar: Boolean(targetWordCount),
  };
}

function wordCountBarColor(progressPercentage: number) {
  if (progressPercentage >= 100) return 'accent';
  if (progressPercentage >= 75) return 'accent';
  if (progressPercentage >= 50) return 'accent';
  if (progressPercentage >= 25) return 'yellow.500';
  return 'red.500';
}

function wordCountBarShadow(progressPercentage: number) {
  if (progressPercentage < 75) return undefined;
  if (progressPercentage >= 100) return 'none';
  return 'none';
}

async function uploadBookCover(file: File, bookId: string) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return { errorKey: 'invalidType' as const };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { errorKey: 'tooLarge' as const };
  }

  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Not authenticated');

  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`/api/cover/${bookId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Upload failed');
  }

  const { coverImageUrl } = (await res.json()) as { coverImageUrl: string };
  return { coverImageUrl };
}

async function removeBookCover(bookId: string) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`/api/cover/${bookId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Remove failed');
}

function BookLanguageField({
  lang,
  colors,
  elementStyles,
  onChange,
}: {
  lang: BookLanguage | '' | undefined;
  colors: ThemeColors;
  elementStyles: ThemeElementStyles;
  onChange: (value: BookLanguage | '') => void;
}) {
  const { t } = useLocalization();
  const bookLanguages = createListCollection({
    items: [
      { label: t('editor.bookLanguage.placeholder'), value: '' },
      { label: t('editor.bookLanguage.fi'), value: 'fi' },
      { label: t('editor.bookLanguage.en'), value: 'en' },
    ],
  });
  const selectedBookLanguage =
    bookLanguages.items.find(item => item.value === (lang || ''))?.label ||
    t('editor.bookLanguage.placeholder');

  return (
    <Field.Root>
      <Field.Label>{t('editor.bookLanguage.label')}</Field.Label>
      <Select.Root
        collection={bookLanguages}
        size="md"
        value={[lang || '']}
        onValueChange={e => onChange(e.value[0] as BookLanguage | '')}
      >
        <Select.HiddenSelect aria-label={t('editor.bookLanguage.label')} />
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
              {selectedBookLanguage}
            </Select.ValueText>
          </Select.Trigger>
          <Select.IndicatorGroup p="2" pl={{ base: 1.5, md: 3 }}>
            <Select.Indicator />
          </Select.IndicatorGroup>
        </Select.Control>
        <Portal>
          <Select.Positioner style={{ zIndex: 2000 }}>
            <Select.Content
              w="full"
              bg={colors.contentBgColor}
              border="1px"
              borderColor={colors.borderColor}
              borderRadius="md"
              boxShadow={elementStyles.boxShadowMd}
              overflow="hidden"
            >
              {bookLanguages.items.map(language => (
                <Select.Item
                  item={language}
                  key={language.value || 'unset'}
                  p="2"
                  _hover={{ bg: colors.textareaHoverBg }}
                >
                  {language.label}
                  <Select.ItemIndicator />
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Positioner>
        </Portal>
      </Select.Root>
      <Text fontSize="sm" color={colors.mutedTextColor} mt={2}>
        {t('editor.bookLanguage.hint')}
      </Text>
    </Field.Root>
  );
}

function BookCoverField({
  bookId,
  coverImageUrl,
  colors,
  elementStyles,
}: {
  bookId: string;
  coverImageUrl?: string | null;
  colors: ThemeColors;
  elementStyles: ThemeElementStyles;
}) {
  const { t } = useLocalization();
  const bookOperationsStore = useBookOperationsStore();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadBookCover(file, bookId);
      if ('errorKey' in result) {
        toast.error(
          t(`editor.cover.errors.${result.errorKey}`),
          t(`editor.cover.errors.${result.errorKey}Message`)
        );
        return;
      }
      await bookOperationsStore.updateBookCoverImageUrl(result.coverImageUrl);
      toast.success(t('editor.cover.uploadSuccess'), t('editor.cover.uploadSuccessMessage'));
    } catch (err) {
      toast.error(
        t('editor.cover.uploadFailed'),
        err instanceof Error ? err.message : t('editor.cover.errors.uploadFailedMessage')
      );
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveCover = async () => {
    if (!coverImageUrl) return;
    setIsRemoving(true);
    try {
      await removeBookCover(bookId);
      await bookOperationsStore.updateBookCoverImageUrl(null);
      toast.success(t('editor.cover.removeSuccess'), t('editor.cover.removeSuccessMessage'));
    } catch (err) {
      toast.error(
        t('editor.cover.removeFailed'),
        err instanceof Error ? err.message : t('editor.cover.errors.removeFailedMessage')
      );
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <Field.Root w="full">
      <Field.Label htmlFor="book-cover-upload">{t('editor.cover.label')}</Field.Label>
      <Box
        mt={1}
        p={{ base: 3, md: 4 }}
        w="full"
        border={coverImageUrl ? '1px solid' : '1px dashed'}
        borderColor={colors.borderColor}
        borderRadius="md"
        bg={coverImageUrl ? colors.textareaHoverBg : colors.contentBgColor}
        boxShadow={coverImageUrl ? elementStyles.boxShadowSm : undefined}
      >
        {coverImageUrl ? (
          <VStack gap={3} align="start">
            <Image
              src={coverImageUrl}
              alt={t('editor.cover.alt')}
              htmlWidth={80}
              htmlHeight={120}
              maxH="120px"
              maxW="80px"
              objectFit="cover"
              borderRadius="sm"
            />
            <Flex gap={2} wrap="wrap">
              <Button
                size="sm"
                bg={colors.dialogPrimaryBg}
                color="white"
                _hover={{ bg: colors.dialogPrimaryHoverBg }}
                _active={{ bg: colors.dialogPrimaryActiveBg }}
                boxShadow={colors.dialogPrimaryBoxShadow}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <Flex align="center" gap={2}>
                  <ImagePlus size={16} />
                  <Text>{t('editor.cover.replace')}</Text>
                </Flex>
              </Button>
              <Button
                size="sm"
                bg={colors.dialogDangerBg}
                color="white"
                _hover={{ bg: colors.dialogDangerHoverBg }}
                _active={{ bg: colors.dialogDangerActiveBg }}
                boxShadow={colors.dialogDangerBoxShadow}
                onClick={handleRemoveCover}
                disabled={isRemoving}
              >
                <Flex align="center" gap={2}>
                  <Trash2 size={16} />
                  <Text>{t('editor.cover.remove')}</Text>
                </Flex>
              </Button>
            </Flex>
          </VStack>
        ) : (
          <VStack gap={2} align="start">
            <Button
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              boxShadow={elementStyles.boxShadowSm}
            >
              <Flex align="center" gap={2}>
                <ImagePlus size={16} />
                <Text>{t('editor.cover.upload')}</Text>
              </Flex>
            </Button>
            <Text fontSize="sm" color={colors.mutedTextColor}>
              {t('editor.cover.hint')}
            </Text>
          </VStack>
        )}
        <input
          ref={fileInputRef}
          id="book-cover-upload"
          name="book-cover"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleCoverUpload}
          aria-label={t('editor.cover.upload')}
          style={{ display: 'none' }}
        />
      </Box>
    </Field.Root>
  );
}

function BookWordCountProgress({
  progressPercentage,
  colors,
}: {
  progressPercentage: number;
  colors: ThemeColors;
}) {
  const { t } = useLocalization();

  return (
    <Box mt={1} mb={3} w="full">
      <Box width="full" height="6px" bg={colors.wordCountBg} borderRadius="full" overflow="hidden">
        <Box
          width={`${progressPercentage}%`}
          height="100%"
          borderRadius="full"
          bg={wordCountBarColor(progressPercentage)}
          boxShadow={wordCountBarShadow(progressPercentage)}
          transition="width 0.5s ease-in-out, box-shadow 0.3s ease"
        />
      </Box>
      <Text fontSize="sm" color={colors.mutedTextColor} mt={2}>
        {progressPercentage}% {t('editor.complete')}
      </Text>
    </Box>
  );
}

export const BookMetadataBasicTab = observer(() => {
  const { t } = useLocalization();
  const { colors, elementStyles } = useThemeValues();
  const { currentBook } = useBookStateStore();
  const bookOperationsStore = useBookOperationsStore();

  if (!currentBook) return null;

  const totalWordCount = countBookWords(currentBook.chapters);
  const { progressPercentage, showBar } = bookProgress(totalWordCount, currentBook.targetWordCount);
  const wordCountColor = getWordCountStatusColor(
    totalWordCount,
    currentBook.targetWordCount || '',
    colors.activeTabColor
  );

  return (
    <Grid
      templateColumns={{ base: '1fr', lg: 'minmax(0, 1fr) minmax(0, 1fr)' }}
      gap={{ base: 5, lg: 10 }}
      p={{ base: 2, md: 4 }}
      maxW="wide"
      w="full"
      mx="auto"
      alignItems="start"
    >
      <VStack gap={5} w="full" align="stretch">
        <Input
          value={currentBook.title}
          onChange={e => bookOperationsStore.updateBookTitle(e.target.value)}
          placeholder={t('editor.placeholders.bookTitle')}
          label={t('editor.placeholders.bookTitle')}
          color={colors.headingColor}
          textOverflow="ellipsis"
        />
        <Input
          value={currentBook.author || ''}
          onChange={e => bookOperationsStore.updateBookAuthor(e.target.value)}
          placeholder={t('editor.placeholders.bookAuthor')}
          label={t('editor.placeholders.bookAuthor')}
          textOverflow="ellipsis"
        />
        <BookLanguageField
          lang={currentBook.lang}
          colors={colors}
          elementStyles={elementStyles}
          onChange={value => bookOperationsStore.updateBookLang(value)}
        />
        <Flex gap={4} direction={{ base: 'column', md: 'row' }} w="full">
          <Input
            value={currentBook.targetWordCount || ''}
            onChange={e => bookOperationsStore.updateBookTargetWordCount(e.target.value)}
            placeholder={t('editor.placeholders.targetWordCount')}
            label={t('editor.placeholders.targetWordCount')}
            textOverflow="ellipsis"
            type="number"
          />

          <Field.Root>
            <Field.Label mb={2}>{t('editor.bookWordCount')}</Field.Label>
            <Text fontWeight="bold" color={wordCountColor}>
              {totalWordCount.toLocaleString()}
            </Text>
          </Field.Root>
        </Flex>
        {showBar ? (
          <BookWordCountProgress progressPercentage={progressPercentage} colors={colors} />
        ) : null}
        <Textarea
          value={currentBook.dedication || ''}
          onChange={e => bookOperationsStore.updateBookDedication(e.target.value)}
          placeholder={t('editor.dedication.placeholder')}
          label={t('editor.dedication.label')}
          helperText={t('editor.dedication.hint')}
          minHeight="100px"
        />
      </VStack>
      <VStack gap={5} w="full" align="stretch">
        <Field.Root>
          <Field.Label htmlFor="book-description">
            {t('editor.placeholders.bookDescription')}
          </Field.Label>
          <MarkdownTextarea
            id="book-description"
            value={currentBook.description || ''}
            onChange={e => bookOperationsStore.updateBookDescription(e.target.value)}
            placeholder={t('editor.placeholders.bookDescription')}
            minHeight="120px"
          />
        </Field.Root>
        <BookCoverField
          bookId={currentBook.id}
          coverImageUrl={currentBook.coverImageUrl}
          colors={colors}
          elementStyles={elementStyles}
        />
      </VStack>
    </Grid>
  );
});
