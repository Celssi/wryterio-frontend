import { MAX_SUGGESTION_TEXT_CHARS } from '@/lib/aiSuggestionsLimits';
import { suggestCorrections } from '@/lib/server/aiSuggestions';
import { anthropicConfigured } from '@/lib/server/anthropic';
import { verifyAuth } from '@/utils/apiAuth';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const BodySchema = z.object({
  text: z.string().min(1).max(MAX_SUGGESTION_TEXT_CHARS),
});

/**
 * POST /api/ai/suggestions
 * Body: { text: string } (plain text, length-capped)
 * Returns correction suggestions. Does not save anything.
 */
export async function POST(request: NextRequest) {
  try {
    const userId = await verifyAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Kirjaudu sisään.' }, { status: 401 });
    }

    if (!anthropicConfigured()) {
      return NextResponse.json(
        { error: 'AI-ehdotukset eivät ole käytössä.' },
        { status: 503 }
      );
    }

    const json = await request.json().catch(() => null);
    const body = BodySchema.safeParse(json);
    if (!body.success) {
      return NextResponse.json({ error: 'Virheellinen pyyntö.' }, { status: 400 });
    }

    const suggestions = await suggestCorrections(body.data.text);
    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('AI suggestions failed:', error);
    return NextResponse.json(
      { error: 'Korjausehdotusten haku epäonnistui. Yritä uudelleen.' },
      { status: 502 }
    );
  }
}
