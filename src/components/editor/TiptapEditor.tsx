'use client';

import { TiptapToolbar, useColorModeHelpers } from '@/components/editor';
import { readWritingPlace, writeWritingPlace } from '@/lib/resumeWriting';
import { Box } from '@chakra-ui/react';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import React, { useEffect, useRef } from 'react';

interface TiptapEditorProps {
  chapterId: string;
  content: string;
  placeholder?: string;
  onChangeAction: (content: string) => void;
  /** Uploads an image for the chapter; enables the image button when given. */
  onImageUpload?: (file: File) => Promise<string | null>;
  /** Accessible name for the writing surface, e.g. "Chapter text: 18 – Title". */
  ariaLabel?: string;
}

function editorAttributes(ariaLabel?: string): Record<string, string> {
  return {
    class: 'tiptap-editor-content',
    role: 'textbox',
    'aria-multiline': 'true',
    ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
  };
}

export const TiptapEditor = ({
  chapterId,
  content,
  placeholder = 'Start writing here...',
  onChangeAction,
  onImageUpload,
  ariaLabel,
}: TiptapEditorProps) => {
  const { isDark, colors } = useColorModeHelpers();
  const onChangeRef = useRef(onChangeAction);
  const lastEmittedContentRef = useRef(content);
  const scrollRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onChangeRef.current = onChangeAction;
  }, [onChangeAction]);

  const editor = useEditor(
    {
      extensions: [
        // StarterKit v3 already bundles Underline (and Link); adding it again warns about a duplicate.
        StarterKit,
        Image.configure({ inline: false, allowBase64: false }),
        Placeholder.configure({
          placeholder,
          emptyEditorClass: 'is-editor-empty',
        }),
      ],
      content,
      editorProps: {
        attributes: editorAttributes(ariaLabel),
      },
      onCreate: ({ editor: activeEditor }) => {
        lastEmittedContentRef.current = activeEditor.getHTML();
        const place = readWritingPlace(chapterId);
        if (!place) return;
        const max = activeEditor.state.doc.content.size;
        const from = Math.min(Math.max(place.from, 0), max);
        const to = Math.min(Math.max(place.to, from), max);
        activeEditor.commands.setTextSelection({ from, to });
        requestAnimationFrame(() => {
          const scroller = scrollRef.current;
          if (scroller) scroller.scrollTop = place.scrollTop;
          activeEditor.commands.focus();
        });
      },
      onUpdate: ({ editor: activeEditor }) => {
        const html = activeEditor.getHTML();
        lastEmittedContentRef.current = html;
        onChangeRef.current(html);
      },
      onSelectionUpdate: ({ editor: activeEditor }) => {
        const { from, to } = activeEditor.state.selection;
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
          writeWritingPlace(chapterId, {
            from,
            to,
            scrollTop: scrollRef.current?.scrollTop ?? 0,
          });
        }, 200);
      },
      immediatelyRender: false,
    },
    [chapterId, placeholder]
  );

  // Keep the accessible name in sync when the chapter is renamed (without recreating the editor).
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    editor.setOptions({ editorProps: { attributes: editorAttributes(ariaLabel) } });
  }, [editor, ariaLabel]);

  // Keep TipTap in sync when chapter content changes externally (e.g. import update).
  useEffect(() => {
    if (!editor) return;
    if (content === lastEmittedContentRef.current) return;
    if (content === editor.getHTML()) {
      lastEmittedContentRef.current = content;
      return;
    }

    editor.commands.setContent(content, { emitUpdate: false });
    lastEmittedContentRef.current = content;
  }, [content, editor]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || !editor) return;
    const onScroll = () => {
      const { from, to } = editor.state.selection;
      writeWritingPlace(chapterId, {
        from,
        to,
        scrollTop: scroller.scrollTop,
      });
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [chapterId, editor]);

  useEffect(() => {
    const timerRef = saveTimerRef;
    return () => {
      const timer = timerRef.current;
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <Box
      width="100%"
      height="100%"
      position="relative"
      display="flex"
      flexDirection="column"
      minH={0}
      style={
        {
          '--tiptap-blockquote-border': colors.editorBlockquoteBorderColor,
          '--tiptap-blockquote-text': colors.editorBlockquoteTextColor,
          '--tiptap-code-block-bg': colors.editorCodeBlockBg,
          '--tiptap-code-block-color': colors.editorCodeBlockColor,
          '--tiptap-code-inline-bg': colors.editorCodeInlineBg,
          '--tiptap-placeholder-color': colors.editorPlaceholderColor,
          '--tiptap-hr-color': colors.editorHrColor,
        } as React.CSSProperties
      }
    >
      <TiptapToolbar editor={editor} onImageUpload={onImageUpload} />

      <Box
        ref={scrollRef}
        flex="1"
        minH={0}
        overflowY="auto"
        bg={isDark ? 'transparent' : colors.editorBgColor}
        borderRadius="md"
        position="relative"
      >
        <EditorContent
          editor={editor}
          className="tiptap-editor-surface"
          style={{ color: colors.editorTextColor }}
        />
      </Box>
    </Box>
  );
};
