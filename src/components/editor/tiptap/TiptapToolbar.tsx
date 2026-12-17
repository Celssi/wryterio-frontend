'use client';

import {
  AiSuggestionItem,
  AiSuggestionsModal,
} from '@/components/editor/AiSuggestionsModal';
import { ScrollHintArrows, Tooltip, useThemeValues } from '@/components/ui';
import { useLocalization, useScrollHints } from '@/hooks';
import { useToast } from '@/hooks/useToast';
import { auth } from '@/services';
import { applyTextReplacement } from '@/utils/applyTextReplacement';
import { documentPlainText, selectedPlainText } from '@/utils/editorPlainText';
import { MAX_SUGGESTION_TEXT_CHARS } from '@/lib/aiSuggestionsLimits';
import { Box, Button, ButtonProps, Flex, FlexProps } from '@chakra-ui/react';
import { Editor } from '@tiptap/react';
import {
  Bold,
  Code as CodeIcon,
  FileCode,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  LucideIcon,
  MinusSquare,
  Quote,
  Redo,
  Sparkles,
  Undo,
} from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';

interface TiptapToolbarProps extends FlexProps {
  editor: Editor | null;
  /** Uploads an image and returns its public URL, or null when the upload failed. */
  onImageUpload?: (file: File) => Promise<string | null>;
}

const ToolbarDivider = ({ color }: { color: string }) => (
  <Box width="1px" height="20px" bg={color} mx={1.5} alignSelf="center" flexShrink={0} />
);

interface ToolbarButtonProps extends Omit<ButtonProps, 'children'> {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  activeBg: string;
  activeColor: string;
  hoverBg: string;
}

const ToolbarButton = ({
  icon: Icon,
  label,
  isActive,
  activeBg,
  activeColor,
  hoverBg,
  ...props
}: ToolbarButtonProps) => (
  <Tooltip content={label}>
    <Button
      aria-label={label}
      aria-pressed={isActive === undefined ? undefined : isActive}
      size={{ base: 'sm', md: 'sm' }}
      variant="ghost"
      flexShrink={0}
      minW={{ base: '44px', md: 'auto' }}
      h={{ base: '44px', md: '36px' }}
      p={{ base: 0, md: 2 }}
      bg={isActive ? activeBg : undefined}
      color={isActive ? activeColor : undefined}
      borderRadius="md"
      transition="all 0.15s ease"
      _hover={{ bg: isActive ? activeBg : hoverBg }}
      {...props}
    >
      <Icon size={16} aria-hidden />
    </Button>
  </Tooltip>
);

export const TiptapToolbar = ({ editor, onImageUpload, ...props }: TiptapToolbarProps) => {
  const { colors } = useThemeValues();
  const { t } = useLocalization();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<AiSuggestionItem[]>([]);
  const stripRef = useRef<HTMLDivElement>(null);
  const scrollHints = useScrollHints(stripRef, editor);

  if (!editor) {
    return null;
  }

  const handleImageSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onImageUpload) return;

    setIsUploading(true);
    try {
      const src = await onImageUpload(file);
      if (src) {
        const alt = file.name.replace(/\.[^.]+$/, '');
        editor.chain().focus().setImage({ src, alt }).run();
      }
    } finally {
      setIsUploading(false);
    }
  };

  const requestAiSuggestions = async () => {
    const selected = selectedPlainText(editor).trim();
    const source = selected || documentPlainText(editor).trim();
    const text = source.slice(0, MAX_SUGGESTION_TEXT_CHARS);

    if (text.length < 2) {
      toast.error(t('editor.aiSuggestions.tooShort'), t('editor.aiSuggestions.tooShortMessage'));
      return;
    }

    setAiOpen(true);
    setAiLoading(true);
    setAiError(null);
    setSuggestions([]);

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error(t('editor.aiSuggestions.authRequired'));

      const res = await fetch('/api/ai/suggestions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || t('editor.aiSuggestions.requestFailed'));
      }

      const data = (await res.json()) as {
        suggestions?: Omit<AiSuggestionItem, 'id'>[];
      };

      setSuggestions(
        (data.suggestions ?? []).map(item => ({
          ...item,
          id: crypto.randomUUID(),
        }))
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : t('editor.aiSuggestions.requestFailed'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleAccept = (index: number) => {
    const item = suggestions[index];
    if (!item) return;
    const applied = applyTextReplacement(editor, item.original, item.replacement);
    if (!applied) {
      toast.error(
        t('editor.aiSuggestions.applyFailed'),
        t('editor.aiSuggestions.applyFailedMessage')
      );
    }
    setSuggestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleReject = (index: number) => {
    setSuggestions(prev => prev.filter((_, i) => i !== index));
  };

  const btnProps = {
    activeBg: colors.editorToolbarActiveBg,
    activeColor: colors.editorToolbarActiveColor,
    hoverBg: colors.tabHoverBg,
  };

  return (
    <Box position="relative" mb={2}>
      <Flex
        ref={stripRef}
        p={{ base: 1, md: 2 }}
        borderBottom="1px solid"
        borderColor={colors.editorToolbarBorderColor}
        bg={colors.editorToolbarBg}
        borderTopRadius="md"
        wrap="nowrap"
        overflowX="auto"
        className="wr-scroll-strip"
        overflowY="hidden"
        gap={{ base: 0.5, md: 1 }}
        css={{
          '& svg': {
            width: '16px',
            height: '16px',
            '@media (max-width: 768px)': {
              width: '14px',
              height: '14px',
            },
          },
        }}
        role="toolbar"
        aria-label={t('editor.toolbar.label')}
        {...props}
      >
        {/* History group */}
        <ToolbarButton
          icon={Undo}
          label={t('editor.toolbar.undo')}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={Redo}
          label={t('editor.toolbar.redo')}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          {...btnProps}
        />
        <ToolbarDivider color={colors.editorToolbarDividerColor} />

        {/* Text formatting group */}
        <ToolbarButton
          icon={Bold}
          label={t('editor.toolbar.bold')}
          isActive={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={Italic}
          label={t('editor.toolbar.italic')}
          isActive={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={CodeIcon}
          label={t('editor.toolbar.code')}
          isActive={editor.isActive('code')}
          onClick={() => editor.chain().focus().toggleCode().run()}
          disabled={!editor.can().chain().focus().toggleCode().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={FileCode}
          label={t('editor.toolbar.codeBlock')}
          isActive={editor.isActive('codeBlock')}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          disabled={!editor.can().chain().focus().toggleCodeBlock().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={Quote}
          label={t('editor.toolbar.quote')}
          isActive={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          disabled={!editor.can().chain().focus().toggleBlockquote().run()}
          {...btnProps}
        />

        <ToolbarDivider color={colors.editorToolbarDividerColor} />

        {/* Sub-chapter headings: H3 = sub-chapter (### in exports), H4 = sub-heading */}
        <ToolbarButton
          icon={Heading3}
          label={t('editor.toolbar.heading3')}
          isActive={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          disabled={!editor.can().chain().focus().toggleHeading({ level: 3 }).run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={Heading4}
          label={t('editor.toolbar.heading4')}
          isActive={editor.isActive('heading', { level: 4 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
          disabled={!editor.can().chain().focus().toggleHeading({ level: 4 }).run()}
          {...btnProps}
        />

        <ToolbarDivider color={colors.editorToolbarDividerColor} />

        {/* Lists & structure group */}
        <ToolbarButton
          icon={List}
          label={t('editor.toolbar.bulletList')}
          isActive={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={!editor.can().chain().focus().toggleBulletList().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={ListOrdered}
          label={t('editor.toolbar.orderedList')}
          isActive={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          disabled={!editor.can().chain().focus().toggleOrderedList().run()}
          {...btnProps}
        />
        <ToolbarButton
          icon={MinusSquare}
          label={t('editor.toolbar.divider')}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          disabled={!editor.can().chain().focus().setHorizontalRule().run()}
          {...btnProps}
        />
        {onImageUpload && (
          <>
            <ToolbarButton
              icon={ImagePlus}
              label={t('editor.toolbar.image')}
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              {...btnProps}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              hidden
              aria-label={t('editor.toolbar.image')}
              onChange={handleImageSelected}
            />
          </>
        )}

        <ToolbarDivider color={colors.editorToolbarDividerColor} />
        <ToolbarButton
          icon={Sparkles}
          label={t('editor.toolbar.aiSuggestions')}
          onClick={() => void requestAiSuggestions()}
          disabled={aiLoading}
          {...btnProps}
        />
      </Flex>
      <ScrollHintArrows targetRef={stripRef} bg={colors.editorToolbarBg} {...scrollHints} />

      <AiSuggestionsModal
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        suggestions={suggestions}
        isLoading={aiLoading}
        error={aiError}
        onAccept={handleAccept}
        onReject={handleReject}
      />
    </Box>
  );
};
