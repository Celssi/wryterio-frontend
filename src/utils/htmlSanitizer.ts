/**
 * Sanitizes HTML content to prevent XSS attacks
 * This is a basic implementation. For production, consider using a library like DOMPurify
 */

/**
 * Escapes HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Allowed HTML tags for book content
 */
const ALLOWED_TAGS = [
  'p',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'em',
  'u',
  'b',
  'i',
  'div',
  'span',
];
const _ALLOWED_ATTRIBUTES = ['style'];

/**
 * Removes all HTML tags except allowed ones
 */
function stripDisallowedTags(html: string): string {
  // Remove script, style, and other dangerous tags
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
  sanitized = sanitized.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
  sanitized = sanitized.replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '');
  sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, ''); // Remove event handlers

  // Remove disallowed attributes from allowed tags
  const tagPattern = new RegExp(`<(${ALLOWED_TAGS.join('|')})([^>]*)>`, 'gi');
  sanitized = sanitized.replace(tagPattern, (match, tag, attributes) => {
    // Only keep allowed attributes
    const allowedAttrs: string[] = [];
    const styleMatch = attributes.match(/style\s*=\s*["']([^"']*)["']/i);
    if (styleMatch) {
      // Only allow safe CSS properties
      const styleValue = styleMatch[1];
      const safeStyles = [
        'margin-top',
        'margin-bottom',
        'text-align',
        'font-style',
        'font-family',
        'color',
        'font-size',
      ];
      const safeStyleParts = styleValue.split(';').filter((part: string) => {
        const prop = part.split(':')[0].trim().toLowerCase();
        return safeStyles.some(safe => prop.startsWith(safe));
      });
      if (safeStyleParts.length > 0) {
        allowedAttrs.push(`style="${safeStyleParts.join('; ')}"`);
      }
    }
    return `<${tag}${allowedAttrs.length > 0 ? ' ' + allowedAttrs.join(' ') : ''}>`;
  });

  // Remove any tags that aren't in the allowed list (but preserve closing tags for allowed tags)
  const allTagsPattern = /<\/?([a-zA-Z][a-zA-Z0-9]*)[^>]*>/g;
  sanitized = sanitized.replace(allTagsPattern, (match, tagName) => {
    const lowerTag = tagName.toLowerCase();
    if (ALLOWED_TAGS.includes(lowerTag)) {
      return match; // Keep allowed tags
    }
    return ''; // Remove disallowed tags
  });

  return sanitized;
}

/**
 * Sanitizes HTML content for safe insertion into documents
 * @param html - HTML string to sanitize
 * @returns Sanitized HTML string
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  // First strip dangerous tags and attributes
  let sanitized = stripDisallowedTags(html);

  // Escape any remaining unescaped content
  // This is a simplified approach - for production, use a proper HTML parser
  return sanitized;
}

/**
 * Sanitizes plain text for use in HTML attributes or text content
 * @param text - Text to sanitize
 * @returns Escaped text safe for HTML
 */
export function sanitizeText(text: string): string {
  if (!text) return '';
  return escapeHtml(text);
}

/**
 * Sanitizes a string for use in file names
 * @param filename - Filename to sanitize
 * @returns Sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  if (!filename) return 'document';

  // Remove or replace dangerous characters
  return filename
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_') // Remove invalid filename characters
    .replace(/\s+/g, '_') // Replace spaces with underscores
    .replace(/_{2,}/g, '_') // Replace multiple underscores with single
    .replace(/^_+|_+$/g, '') // Remove leading/trailing underscores
    .substring(0, 255); // Limit length
}
