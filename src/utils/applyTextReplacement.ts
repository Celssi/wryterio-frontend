import type { Editor } from '@tiptap/react';

/**
 * Replaces the first exact plain-text match of `original` with `replacement`
 * inside the TipTap document. Returns true when a match was applied.
 */
export function applyTextReplacement(
  editor: Editor,
  original: string,
  replacement: string
): boolean {
  if (!original || original === replacement) return false;

  const { doc } = editor.state;
  let from = -1;
  let to = -1;

  doc.descendants((node, pos) => {
    if (from !== -1 || !node.isText || !node.text) return;
    const index = node.text.indexOf(original);
    if (index === -1) return;
    from = pos + index;
    to = from + original.length;
  });

  if (from === -1) return false;

  return editor.chain().focus().insertContentAt({ from, to }, replacement).run();
}
