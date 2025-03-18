import { useColorModeHelpers } from '@/components/editor/hooks/useColorModeHelpers';
import { Box, Button, Flex, FlexProps } from '@chakra-ui/react';
import { Editor } from '@tiptap/react';
import {
  Bold,
  Code as CodeIcon,
  FileCode,
  Italic,
  List,
  ListOrdered,
  MinusSquare,
  Quote,
  Redo,
  Undo,
} from 'lucide-react';

interface TiptapToolbarProps extends FlexProps {
  editor: Editor | null;
}

export const TiptapToolbar = ({ editor, ...props }: TiptapToolbarProps) => {
  const { isDark } = useColorModeHelpers();

  if (!editor) {
    return null;
  }

  return (
    <Flex
      p={2}
      mb={2}
      borderBottom="1px solid"
      borderColor={isDark ? 'gray.700' : 'gray.200'}
      bg={isDark ? 'gray.800' : 'gray.50'}
      borderTopRadius="md"
      wrap="wrap"
      {...props}
    >
      {/* Text formatting */}
      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('bold') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
      >
        <Bold size={16} />
      </Button>

      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('italic') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
      >
        <Italic size={16} />
      </Button>

      <Box
        borderLeft="1px solid"
        borderColor={isDark ? 'gray.700' : 'gray.200'}
        mx={2}
        height="20px"
      />

      {/* Code formatting */}
      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('code') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleCode().run()}
        disabled={!editor.can().chain().focus().toggleCode().run()}
      >
        <CodeIcon size={16} />
      </Button>

      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('codeBlock') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        disabled={!editor.can().chain().focus().toggleCodeBlock().run()}
      >
        <FileCode size={16} />
      </Button>

      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('blockquote') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        disabled={!editor.can().chain().focus().toggleBlockquote().run()}
      >
        <Quote size={16} />
      </Button>

      <Box
        borderLeft="1px solid"
        borderColor={isDark ? 'gray.700' : 'gray.200'}
        mx={2}
        height="20px"
      />

      {/* Lists */}
      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('bulletList') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        disabled={!editor.can().chain().focus().toggleBulletList().run()}
      >
        <List size={16} />
      </Button>

      <Button
        size="sm"
        variant="ghost"
        mr={1}
        colorScheme={editor.isActive('orderedList') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        disabled={!editor.can().chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered size={16} />
      </Button>

      <Box
        borderLeft="1px solid"
        borderColor={isDark ? 'gray.700' : 'gray.200'}
        mx={2}
        height="20px"
      />

      {/* Horizontal rule */}
      <Button
        size="sm"
        variant="ghost"
        mr={1}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        disabled={!editor.can().chain().focus().setHorizontalRule().run()}
      >
        <MinusSquare size={16} />
      </Button>

      <Box
        borderLeft="1px solid"
        borderColor={isDark ? 'gray.700' : 'gray.200'}
        mx={2}
        height="20px"
      />

      {/* Undo/Redo */}
      <Button
        size="sm"
        variant="ghost"
        mr={1}
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
      >
        <Undo size={16} />
      </Button>

      <Button
        size="sm"
        variant="ghost"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
      >
        <Redo size={16} />
      </Button>
    </Flex>
  );
}; 