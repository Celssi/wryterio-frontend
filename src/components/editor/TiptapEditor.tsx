'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { TiptapToolbar } from '@/components/editor/tiptap';
import { Box } from '@chakra-ui/react';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect } from 'react';

interface TiptapEditorProps {
  content: string;
  placeholder?: string;
  onChange: (content: string) => void;
}

export const TiptapEditor = ({
  content,
  placeholder = 'Start writing here...',
  onChange,
}: TiptapEditorProps) => {
  const { isDark } = useColorModeHelpers();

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
      onChange(editor.getHTML());
    },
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
        bg={isDark ? 'transparent' : 'white'}
        borderRadius="md"
        position="relative"
      >
        <EditorContent
          editor={editor}
          style={{
            height: '100%',
            padding: '1rem',
            fontFamily: 'Georgia, serif',
            lineHeight: '1.6rem',
            color: isDark ? '#E2E8F0' : '#1A202C',
            fontSize: '1rem',
            letterSpacing: '0.01em',
          }}
        />
      </Box>

      {/* Add CSS for editor styling */}
      <style jsx global>{`
        .tiptap-editor-content {
          min-height: 100%;
          outline: none;
        }

        .tiptap-editor-content p {
          margin-bottom: 1rem;
        }

        /* Fix for italic text */
        .tiptap-editor-content em {
          font-style: italic;
        }

        /* Style for markdown blockquotes */
        .tiptap-editor-content blockquote {
          border-left: 3px solid ${isDark ? '#4A5568' : '#CBD5E0'};
          padding-left: 1rem;
          font-style: italic;
          color: ${isDark ? '#A0AEC0' : '#4A5568'};
          margin: 1rem 0;
        }

        /* Style for code blocks */
        .tiptap-editor-content pre {
          background: ${isDark ? '#2D3748' : '#F7FAFC'};
          color: ${isDark ? '#E2E8F0' : '#1A202C'};
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
          padding: 0.75rem 1rem;
          border-radius: 5px;
          overflow-x: auto;
          margin: 1rem 0;
        }

        /* Style for code inline */
        .tiptap-editor-content code {
          background: ${isDark ? 'rgba(45, 55, 72, 0.5)' : 'rgba(237, 242, 247, 0.7)'};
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
          color: ${isDark ? '#718096' : '#A0AEC0'};
          pointer-events: none;
          height: 0;
        }

        /* Horizontal rule styling */
        .tiptap-editor-content hr {
          height: 1px;
          border: none;
          background-color: ${isDark ? '#4A5568' : '#E2E8F0'};
          margin: 1.5rem 0;
        }
      `}</style>
    </Box>
  );
};
