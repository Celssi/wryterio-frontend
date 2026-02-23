import { useThemeValues } from '@/components/ui';
import { Button, Flex, FlexProps } from '@chakra-ui/react';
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
  const { colors } = useThemeValues();

  if (!editor) {
    return null;
  }

  return (
    <Flex
      p={{ base: 1, md: 2 }}
      mb={2}
      borderBottom="1px solid"
      borderColor={colors.editorToolbarBorderColor}
      bg={colors.editorToolbarBg}
      borderTopRadius="md"
      wrap="nowrap"
      overflowX="auto"
      overflowY="hidden"
      css={{
        '&::-webkit-scrollbar': {
          height: '4px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: colors.scrollbarThumbBg,
          borderRadius: '24px',
        },
        scrollbarWidth: 'thin',
        '& svg': {
          width: '16px',
          height: '16px',
          '@media (max-width: 768px)': {
            width: '14px',
            height: '14px',
          },
        },
      }}
      {...props}
    >
      {/* Text formatting */}
      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('bold') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
      >
        <Bold size={16} />
      </Button>

      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('italic') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
      >
        <Italic size={16} />
      </Button>

      {/* Code formatting */}
      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('code') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleCode().run()}
        disabled={!editor.can().chain().focus().toggleCode().run()}
      >
        <CodeIcon size={16} />
      </Button>

      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('codeBlock') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        disabled={!editor.can().chain().focus().toggleCodeBlock().run()}
      >
        <FileCode size={16} />
      </Button>

      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('blockquote') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        disabled={!editor.can().chain().focus().toggleBlockquote().run()}
      >
        <Quote size={16} />
      </Button>

      {/* Lists */}
      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('bulletList') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        disabled={!editor.can().chain().focus().toggleBulletList().run()}
      >
        <List size={16} />
      </Button>

      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        colorScheme={editor.isActive('orderedList') ? 'teal' : undefined}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        disabled={!editor.can().chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered size={16} />
      </Button>

      {/* Horizontal rule */}
      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        disabled={!editor.can().chain().focus().setHorizontalRule().run()}
      >
        <MinusSquare size={16} />
      </Button>

      {/* Undo/Redo */}
      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        mr={{ base: 0.5, md: 1 }}
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
      >
        <Undo size={16} />
      </Button>

      <Button
        size={{ base: 'xs', md: 'sm' }}
        variant="ghost"
        minW={{ base: '32px', md: 'auto' }}
        p={{ base: 1, md: 2 }}
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
      >
        <Redo size={16} />
      </Button>
    </Flex>
  );
};
