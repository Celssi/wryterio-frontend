'use client';

import { TiptapToolbar, useColorModeHelpers } from '@/components/editor';
import { Box } from '@chakra-ui/react';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import React, { useRef } from 'react';

interface TiptapEditorProps {
  content: string;
  placeholder?: string;
  onChangeAction: (content: string) => void;
}

export const TiptapEditor = ({
  content,
  placeholder = 'Start writing here...',
  onChangeAction,
}: TiptapEditorProps) => {
  const { isDark, colors } = useColorModeHelpers();
  const onChangeRef = useRef(onChangeAction);
  onChangeRef.current = onChangeAction;

  const editor = useEditor(
    {
      extensions: [
        StarterKit,
        Underline,
        Placeholder.configure({
          placeholder,
          emptyEditorClass: 'is-editor-empty',
        }),
      ],
      content,
      editorProps: {
        attributes: {
          class: 'tiptap-editor-content',
        },
      },
      onUpdate: ({ editor: activeEditor }) => {
        onChangeRef.current(activeEditor.getHTML());
      },
      immediatelyRender: false,
    },
    [placeholder]
  );

  return (
    <Box
      width="100%"
      height="100%"
      position="relative"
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
      <TiptapToolbar editor={editor} />

      <Box
        h="calc(100% - 50px)"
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
