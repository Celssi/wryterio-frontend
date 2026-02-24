import { auth } from './firebase';

/**
 * Generate a new Wryterio API token for MCP/ChatDM integration.
 * The token is shown only once - user must copy it.
 */
export async function generateApiToken(): Promise<string> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error('User not authenticated');
  }

  const response = await fetch('/api/api-token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to generate API token');
  }

  const data = await response.json();
  return data.token;
}
