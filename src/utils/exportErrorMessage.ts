const GENERIC_MESSAGES = new Set([
  'export failed',
  'failed to export book',
  'failed to fetch',
  'networkerror when attempting to fetch resource.',
]);

function firstUsefulText(values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const text = value.trim();
    if (!text) continue;
    if (GENERIC_MESSAGES.has(text.toLowerCase())) continue;
    return text;
  }
  return null;
}

/** Prefer API or thrown error text over a generic export failure string. */
export function exportErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string') {
    return firstUsefulText([error]) ?? fallback;
  }

  if (error && typeof error === 'object') {
    const record = error as { error?: unknown; message?: unknown };
    const fromFields = firstUsefulText([record.message, record.error]);
    if (fromFields) return fromFields;
  }

  if (error instanceof Error) {
    return firstUsefulText([error.message]) ?? fallback;
  }

  return fallback;
}

export async function readExportApiError(response: Response): Promise<string | null> {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = (await response.json().catch(() => ({}))) as {
      error?: unknown;
      message?: unknown;
    };
    return firstUsefulText([data.message, data.error]);
  }

  const text = (await response.text().catch(() => '')).trim();
  return firstUsefulText([text]);
}
