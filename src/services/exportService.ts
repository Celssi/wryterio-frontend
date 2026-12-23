import { Book } from '@/models/content';
import { bookToMarkdown } from '@/utils/bookToMarkdown';
import { readExportApiError } from '@/utils/exportErrorMessage';
import { saveAs } from 'file-saver';

import { auth } from './firebase';

type BooklerFormat = 'docx' | 'pdf' | 'epub';

async function exportWithBookler(book: Book, format: BooklerFormat): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be logged in to export');
  }

  const token = await user.getIdToken();

  const response = await fetch(`/api/export/${format}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ book }),
  });

  if (!response.ok) {
    const apiError = await readExportApiError(response);
    throw new Error(apiError || `Failed to export ${format.toUpperCase()}`);
  }

  const blob = await response.blob();
  const fileName = `${book.title.replace(/\s+/g, '_')}.${format}`;
  saveAs(blob, fileName);
}

/**
 * Export book to DOCX format (Bookler manuscript layout)
 */
export const exportToDocx = async (book: Book): Promise<void> => {
  try {
    await exportWithBookler(book, 'docx');
  } catch (error) {
    console.error('Error exporting to DOCX:', error);
    throw error;
  }
};

/**
 * Export book to PDF format (Bookler book layout)
 */
export const exportToPdf = async (book: Book): Promise<void> => {
  try {
    await exportWithBookler(book, 'pdf');
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw error;
  }
};

/**
 * Export book to EPUB format (Bookler e-book layout)
 */
export const exportToEpub = async (book: Book): Promise<void> => {
  try {
    await exportWithBookler(book, 'epub');
  } catch (error) {
    console.error('Error exporting to EPUB:', error);
    throw error;
  }
};

/**
 * Export book to Markdown format (Wryterio round-trip format)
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
