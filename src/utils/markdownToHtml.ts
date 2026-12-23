import { sanitizeHtml } from '@/utils/htmlSanitizer';
import { marked } from 'marked';

/**
 * Convert markdown to HTML (for chapter content storage).
 * Wryterio stores chapter content as HTML for the TipTap editor.
 */
export async function markdownToHtml(markdown: string): Promise<string> {
  if (!markdown || !markdown.trim()) {
    return '';
  }
  return sanitizeHtml((await marked(markdown.trim())) as string);
}
