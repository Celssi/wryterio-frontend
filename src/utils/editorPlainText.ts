import type { Editor } from '@tiptap/react';

/** Plain text for the current selection, or empty when nothing is selected. */
export function selectedPlainText(editor: Editor): string {
  const { from, to, empty } = editor.state.selection;
  if (empty) return '';
  return editor.state.doc.textBetween(from, to, '\n');
}

/** Full document plain text. */
export function documentPlainText(editor: Editor): string {
  return editor.state.doc.textBetween(0, editor.state.doc.content.size, '\n');
}
