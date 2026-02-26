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
