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
 * Allowed HTML tags for book content (TipTap StarterKit + Image)
 */
const ALLOWED_TAGS = [
  'p',
  'br',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'em',
  'u',
  's',
  'b',
  'i',
  'div',
  'span',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'a',
  'img',
];

const SAFE_STYLE_PROPERTIES = new Set([
  'margin-top',
  'margin-bottom',
  'text-align',
  'font-style',
  'font-family',
  'color',
  'font-size',
]);

const EVENT_HANDLER_ATTR = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/g, (_, dec: string) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n');
}

function normalizeUrl(value: string): string {
  let decoded = decodeHtmlEntities(value).trim();
  // Strip control characters and whitespace used to hide javascript: URLs.
  // oxlint-disable-next-line eslint/no-control-regex
  decoded = decoded.replace(/[\u0000-\u001F\u007F\s]+/g, '');
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep the partially decoded value when the URL is malformed.
  }
  return decoded;
}

function hasDangerousScheme(value: string): boolean {
  return /^(javascript|data):/i.test(normalizeUrl(value));
}

function isSafeHref(href: string): boolean {
  if (!href || hasDangerousScheme(href)) return false;
  return /^(https?:|mailto:|\/)/i.test(normalizeUrl(href));
}

function isSafeImgSrc(src: string): boolean {
  if (!src || hasDangerousScheme(src)) return false;
  return /^(https:\/\/|\/api\/media\/)/i.test(normalizeUrl(src));
}

function sanitizeStyle(styleValue: string): string | null {
  const safeStyleParts = styleValue
    .split(';')
    .map(part => part.trim())
    .filter(Boolean)
    .flatMap(part => {
      const colon = part.indexOf(':');
      if (colon < 0) return [];
      const prop = part.slice(0, colon).trim().toLowerCase();
      const value = part.slice(colon + 1).trim();
      if (!SAFE_STYLE_PROPERTIES.has(prop)) return [];
      if (/url\s*\(|expression|javascript/i.test(value)) return [];
      return [`${prop}: ${value}`];
    });
  return safeStyleParts.length > 0 ? safeStyleParts.join('; ') : null;
}

function stripEventHandlers(html: string): string {
  return html.replace(EVENT_HANDLER_ATTR, '');
}

function readQuotedAttr(attributes: string, name: string): string | null {
  const match = attributes.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, 'i'));
  return match?.[1] ?? null;
}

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
  sanitized = stripEventHandlers(sanitized);

  // Remove disallowed attributes from allowed tags
  const tagPattern = new RegExp(`<(${ALLOWED_TAGS.join('|')})\\b([^>]*)>`, 'gi');
  sanitized = sanitized.replace(tagPattern, (_match, tag: string, attributes: string) => {
    const lowerTag = tag.toLowerCase();
    const allowedAttrs: string[] = [];
    if (lowerTag === 'a') {
      const href = readQuotedAttr(attributes, 'href') ?? '';
      if (isSafeHref(href)) {
        allowedAttrs.push(`href="${href}"`);
        allowedAttrs.push('rel="noopener noreferrer"');
      }
    }
    if (lowerTag === 'img') {
      const src = readQuotedAttr(attributes, 'src') ?? '';
      if (!isSafeImgSrc(src)) {
        return '';
      }
      allowedAttrs.push(`src="${src}"`);
      const alt = readQuotedAttr(attributes, 'alt');
      if (alt) {
        allowedAttrs.push(`alt="${alt}"`);
      }
    }
    const styleValue = readQuotedAttr(attributes, 'style');
    if (styleValue) {
      const safeStyle = sanitizeStyle(styleValue);
      if (safeStyle) {
        allowedAttrs.push(`style="${safeStyle}"`);
      }
    }
    return `<${tag}${allowedAttrs.length > 0 ? ' ' + allowedAttrs.join(' ') : ''}>`;
  });

  // Remove any tags that aren't in the allowed list (but preserve closing tags for allowed tags)
  const allTagsPattern = /<\/?([a-zA-Z][a-zA-Z0-9]*)[^>]*>/g;
  sanitized = sanitized.replace(allTagsPattern, (match, tagName) => {
    const lowerTag = tagName.toLowerCase();
    if (ALLOWED_TAGS.includes(lowerTag)) {
      return match;
    }
    return '';
  });

  // Strip leftover handlers after tags are restored from the original match path.
  return stripEventHandlers(sanitized);
}

/**
 * Sanitizes HTML content for safe insertion into documents
 * @param html - HTML string to sanitize
 * @returns Sanitized HTML string
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';
  return stripDisallowedTags(html);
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
  return (
    filename
      // Control characters are intentional in this filename filter.
      // oxlint-disable-next-line eslint/no-control-regex
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_{2,}/g, '_')
      .replace(/^_+|_+$/g, '')
      .substring(0, 255)
  );
}
