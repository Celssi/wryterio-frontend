import { getPatreonAuthUrl } from '@/lib/patreon';
import { redirect } from 'next/navigation';

export async function GET() {
  const authUrl = getPatreonAuthUrl();
  redirect(authUrl);
}
