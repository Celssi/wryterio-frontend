import { Book } from '@/models/content';
import { bookToMarkdown } from '@/utils/bookToMarkdown';
import { saveAs } from 'file-saver';

import { auth } from './firebase';

/**
 * Export book to DOCX format
 *
 * @param book The book to export
 */
export const exportToDocx = async (book: Book): Promise<void> => {
  try {
    // Get the current user's auth token
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be logged in to export');
    }
    const token = await user.getIdToken();

    // Call the server-side API route to generate DOCX (avoids Node.js dependencies in browser)
    const response = await fetch('/api/export/docx', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(book),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to export DOCX');
    }

    // Get the file blob from the response
    const blob = await response.blob();
    const fileName = `${book.title.replace(/\s+/g, '_')}.docx`;

    // Save the file
    saveAs(blob, fileName);
  } catch (error) {
    console.error('Error exporting to DOCX:', error);
    throw error;
  }
};

/**
 * Export book to Markdown format (Wryterio round-trip format)
 *
 * @param book The book to export
 */
export const exportToMarkdown = async (book: Book): Promise<void> => {
  try {
    const markdown = bookToMarkdown(book);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    saveAs(blob, `${book.title.replace(/\s+/g, '_')}.md`);
  } catch (error) {
    console.error('Error exporting to Markdown:', error);
    throw error;
  }
};
