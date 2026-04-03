import { useThemeValues } from '@/components/ui';
import { Box, Button, ButtonProps, Flex, FlexProps } from '@chakra-ui/react';
import { Editor } from '@tiptap/react';
import {
  Bold,
  Code as CodeIcon,
  FileCode,
  Italic,
  List,
  ListOrdered,
  LucideIcon,
  MinusSquare,
  Quote,
  Redo,
  Undo,
} from 'lucide-react';

interface TiptapToolbarProps extends FlexProps {
  editor: Editor | null;
}

const ToolbarDivider = ({ color }: { color: string }) => (
  <Box width="1px" height="20px" bg={color} mx={1.5} alignSelf="center" flexShrink={0} />
);

interface ToolbarButtonProps extends Omit<ButtonProps, 'children'> {
  icon: LucideIcon;
  isActive?: boolean;
  activeBg: string;
  activeColor: string;
  hoverBg: string;
}

const ToolbarButton = ({
  icon: Icon,
  isActive,
  activeBg,
  activeColor,
  hoverBg,
  ...props
}: ToolbarButtonProps) => (
  <Button
    size={{ base: 'xs', md: 'sm' }}
    variant="ghost"
    minW={{ base: '32px', md: 'auto' }}
    p={{ base: 1, md: 2 }}
    bg={isActive ? activeBg : undefined}
    color={isActive ? activeColor : undefined}
    borderRadius="md"
    transition="all 0.15s ease"
    _hover={{ bg: isActive ? activeBg : hoverBg }}
    {...props}
  >
    <Icon size={16} />
  </Button>
);

export const TiptapToolbar = ({ editor, ...props }: TiptapToolbarProps) => {
  const { colors } = useThemeValues();

  if (!editor) {
    return null;
  }

  const btnProps = {
    activeBg: colors.editorToolbarActiveBg,
    activeColor: colors.editorToolbarActiveColor,
    hoverBg: colors.tabHoverBg,
  };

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
      gap={{ base: 0.5, md: 1 }}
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
      {/* Text formatting group */}
      <ToolbarButton
        icon={Bold}
        isActive={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={Italic}
        isActive={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={CodeIcon}
        isActive={editor.isActive('code')}
        onClick={() => editor.chain().focus().toggleCode().run()}
        disabled={!editor.can().chain().focus().toggleCode().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={FileCode}
        isActive={editor.isActive('codeBlock')}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        disabled={!editor.can().chain().focus().toggleCodeBlock().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={Quote}
        isActive={editor.isActive('blockquote')}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        disabled={!editor.can().chain().focus().toggleBlockquote().run()}
        {...btnProps}
      />

      <ToolbarDivider color={colors.editorToolbarDividerColor} />

      {/* Lists & structure group */}
      <ToolbarButton
        icon={List}
        isActive={editor.isActive('bulletList')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        disabled={!editor.can().chain().focus().toggleBulletList().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={ListOrdered}
        isActive={editor.isActive('orderedList')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        disabled={!editor.can().chain().focus().toggleOrderedList().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={MinusSquare}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        disabled={!editor.can().chain().focus().setHorizontalRule().run()}
        {...btnProps}
      />

      <ToolbarDivider color={colors.editorToolbarDividerColor} />

      {/* History group */}
      <ToolbarButton
        icon={Undo}
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
        {...btnProps}
      />
      <ToolbarButton
        icon={Redo}
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
        {...btnProps}
      />
    </Flex>
  );
};
