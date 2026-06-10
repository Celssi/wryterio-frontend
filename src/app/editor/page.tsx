import type { Metadata } from 'next';

import { ClientEditorPage } from './ClientEditorPage';

export const metadata: Metadata = {
  title: 'Editor | Wryterio',
  description: 'Write and organize your book chapters in the Wryterio editor.',
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  return <ClientEditorPage />;
}
