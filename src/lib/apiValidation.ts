/**
 * Max size for chapter content or book plan (4MB).
 * Exceeding this returns a clear error. Firestore doc limit is 1MB; this allows
 * headroom for JSON/HTML before storage.
 */
export const MAX_CONTENT_BYTES = 4 * 1024 * 1024;

/**
 * Rejects placeholder/null values that would overwrite real content with garbage.
 * Used to prevent AI tools from accidentally destroying user data.
 */
export function isMeaningfulContent(s: string | undefined): boolean {
  if (s === undefined) return false;
  const t = s.trim();
  if (t.length < 2) return false;
  const lower = t.toLowerCase();
  if (lower === 'null' || lower === 'undefined') return false;
  return true;
}

/**
 * Validates content size. Returns error message if over limit, null if ok.
 */
export function validateContentSize(
  content: string | undefined,
  fieldName: string
): string | null {
  if (!content) return null;
  const bytes = new TextEncoder().encode(content).length;
  if (bytes > MAX_CONTENT_BYTES) {
    const mb = (bytes / (1024 * 1024)).toFixed(1);
    return `${fieldName} exceeds ${MAX_CONTENT_BYTES / (1024 * 1024)}MB limit (${mb}MB). Consider splitting.`;
  }
  return null;
}
