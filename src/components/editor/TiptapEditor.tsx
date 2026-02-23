'use client';

import { TiptapToolbar, useColorModeHelpers } from '@/components/editor';
import { useThemeValues } from '@/components/ui';
import { Box } from '@chakra-ui/react';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect } from 'react';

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
  const { isDark } = useColorModeHelpers();
  const { colors } = useThemeValues();

  const editor = useEditor({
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
    onUpdate: ({ editor }) => {
      onChangeAction(editor.getHTML());
    },
    immediatelyRender: false,
  });

  // Update content from props when it changes externally
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [editor, content]);

  return (
    <Box width="100%" height="100%" position="relative">
      {/* Editor Toolbar - now using our extracted component */}
      <TiptapToolbar editor={editor} />

      {/* Text Editor */}
      <Box
        h="calc(100% - 50px)"
        overflowY="auto"
        bg={isDark ? 'transparent' : colors.editorBgColor}
        borderRadius="md"
        position="relative"
      >
        <EditorContent
          editor={editor}
          style={{
            height: '100%',
            width: '100%',
            maxWidth: '100%',
            padding: '1rem',
            fontFamily: 'Georgia, serif',
            lineHeight: '1.6rem',
            color: colors.editorTextColor,
            fontSize: '1rem',
            letterSpacing: '0.01em',
            boxSizing: 'border-box',
          }}
        />
      </Box>

      {/* Add CSS for editor styling */}
      <style jsx global>{`
        .tiptap-editor-content {
          min-height: 100%;
          outline: none;
          max-width: 100%;
          word-wrap: break-word;
          overflow-wrap: break-word;
          padding-bottom: 1rem !important;
        }

        .tiptap-editor-content p {
          margin-bottom: 1rem;
        }

        .tiptap-editor-content p:last-child {
          margin-bottom: 0.5rem;
        }

        /* Fix for italic text */
        .tiptap-editor-content em {
          font-style: italic;
        }

        /* Style for markdown blockquotes */
        .tiptap-editor-content blockquote {
          border-left: 3px solid ${colors.editorBlockquoteBorderColor};
          padding-left: 1rem;
          font-style: italic;
          color: ${colors.editorBlockquoteTextColor};
          margin: 1rem 0;
        }

        /* Style for code blocks */
        .tiptap-editor-content pre {
          background: ${colors.editorCodeBlockBg};
          color: ${colors.editorCodeBlockColor};
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
          padding: 0.75rem 1rem;
          border-radius: 5px;
          overflow-x: auto;
          margin: 1rem 0;
        }

        /* Style for code inline */
        .tiptap-editor-content code {
          background: ${colors.editorCodeInlineBg};
          border-radius: 3px;
          padding: 0.2rem 0.4rem;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
          font-size: 0.9em;
        }

        /* Style for bullet lists */
        .tiptap-editor-content ul {
          padding-left: 1.5rem;
          margin: 1rem 0;
        }

        .tiptap-editor-content ul li {
          margin-bottom: 0.5rem;
        }

        /* Style for ordered lists */
        .tiptap-editor-content ol {
          padding-left: 1.5rem;
          margin: 1rem 0;
        }

        .tiptap-editor-content ol li {
          margin-bottom: 0.5rem;
        }

        /* Empty editor placeholder styling */
        .tiptap-editor-content.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: ${colors.editorPlaceholderColor};
          pointer-events: none;
          height: 0;
        }

        /* Horizontal rule styling */
        .tiptap-editor-content hr {
          height: 1px;
          border: none;
          background-color: ${colors.editorHrColor};
          margin: 1.5rem 0;
        }
      `}</style>
    </Box>
  );
};
