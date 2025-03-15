'use client';

import { useColorMode } from '@/components/ui/providers/ColorMode';
import { Box, Flex, Button } from '@chakra-ui/react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Undo, 
  Redo, 
  MinusSquare, 
  Code as CodeIcon, 
  FileCode, 
  Quote 
} from 'lucide-react';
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
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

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
    <Box 
      width="100%" 
      height="100%" 
      position="relative"
    >
      {/* Editor Toolbar */}
      <Flex 
        p={2} 
        mb={2} 
        borderBottom="1px solid" 
        borderColor={isDark ? "gray.700" : "gray.200"}
        bg={isDark ? "gray.800" : "gray.50"}
        borderTopRadius="md"
        wrap="wrap"
      >
        {/* Text formatting */}
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('bold') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          disabled={!editor?.can().chain().focus().toggleBold().run()}
        >
          <Bold size={16} />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('italic') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          disabled={!editor?.can().chain().focus().toggleItalic().run()}
        >
          <Italic size={16} />
        </Button>
        
        <Box borderLeft="1px solid" borderColor={isDark ? "gray.700" : "gray.200"} mx={2} height="20px" />
        
        {/* Code formatting */}
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('code') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleCode().run()}
          disabled={!editor?.can().chain().focus().toggleCode().run()}
        >
          <CodeIcon size={16} />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('codeBlock') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          disabled={!editor?.can().chain().focus().toggleCodeBlock().run()}
        >
          <FileCode size={16} />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('blockquote') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          disabled={!editor?.can().chain().focus().toggleBlockquote().run()}
        >
          <Quote size={16} />
        </Button>
        
        <Box borderLeft="1px solid" borderColor={isDark ? "gray.700" : "gray.200"} mx={2} height="20px" />
        
        {/* Lists */}
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('bulletList') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          disabled={!editor?.can().chain().focus().toggleBulletList().run()}
        >
          <List size={16} />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          colorScheme={editor?.isActive('orderedList') ? "teal" : undefined}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          disabled={!editor?.can().chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={16} />
        </Button>
        
        <Box borderLeft="1px solid" borderColor={isDark ? "gray.700" : "gray.200"} mx={2} height="20px" />
        
        {/* Horizontal rule */}
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          onClick={() => editor?.chain().focus().setHorizontalRule().run()}
          disabled={!editor?.can().chain().focus().setHorizontalRule().run()}
        >
          <MinusSquare size={16} />
        </Button>
        
        <Box borderLeft="1px solid" borderColor={isDark ? "gray.700" : "gray.200"} mx={2} height="20px" />
        
        {/* Undo/Redo */}
        <Button
          size="sm"
          variant="ghost"
          mr={1}
          onClick={() => editor?.chain().focus().undo().run()}
          disabled={!editor?.can().chain().focus().undo().run()}
        >
          <Undo size={16} />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.chain().focus().redo().run()}
          disabled={!editor?.can().chain().focus().redo().run()}
        >
          <Redo size={16} />
        </Button>
      </Flex>

      {/* Text Editor */}
      <Box 
        h="calc(100% - 50px)" 
        overflowY="auto"
        bg={isDark ? "transparent" : "white"}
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
        
        /* Fix list styling */
        .tiptap-editor-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        
        .tiptap-editor-content ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        
        .tiptap-editor-content ul li, 
        .tiptap-editor-content ol li {
          margin-bottom: 0.5rem;
          display: list-item;
        }
        
        /* Make sure list bullets and numbers are visible */
        .tiptap-editor-content ul li::marker,
        .tiptap-editor-content ol li::marker {
          color: ${isDark ? '#E2E8F0' : '#1A202C'};
        }
        
        /* Horizontal rule styling */
        .tiptap-editor-content hr {
          border: none;
          border-top: 2px solid ${isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'};
          margin: 2rem 0;
        }
        
        /* Code styling */
        .tiptap-editor-content code {
          background-color: ${isDark ? 'rgba(45, 55, 72, 0.5)' : 'rgba(237, 242, 247, 0.7)'};
          color: ${isDark ? '#E2E8F0' : '#1A202C'};
          border-radius: 0.25rem;
          padding: 0.2rem 0.4rem;
          font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
          font-size: 0.875em;
        }
        
        /* Code block styling */
        .tiptap-editor-content pre {
          background-color: ${isDark ? 'rgba(26, 32, 44, 0.8)' : 'rgba(237, 242, 247, 0.7)'};
          color: ${isDark ? '#E2E8F0' : '#1A202C'};
          border-radius: 0.375rem;
          padding: 1rem;
          margin: 1.5rem 0;
          overflow-x: auto;
        }
        
        .tiptap-editor-content pre code {
          background-color: transparent;
          padding: 0;
          border-radius: 0;
          color: inherit;
          font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
          font-size: 0.875em;
          white-space: pre;
        }
        
        /* Blockquote styling */
        .tiptap-editor-content blockquote {
          border-left: 4px solid ${isDark ? 'rgba(129, 230, 217, 0.5)' : 'rgba(49, 151, 149, 0.4)'};
          padding-left: 1rem;
          margin-left: 0;
          margin-right: 0;
          margin-bottom: 1.5rem;
          font-style: italic;
          color: ${isDark ? 'rgba(226, 232, 240, 0.8)' : 'rgba(74, 85, 104, 0.9)'};
        }
        
        .is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: ${isDark ? '#4A5568' : '#A0AEC0'};
          pointer-events: none;
          height: 0;
        }
      `}</style>
    </Box>
  );
}; 