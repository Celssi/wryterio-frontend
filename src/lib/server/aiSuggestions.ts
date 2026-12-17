import { MAX_SUGGESTION_TEXT_CHARS, MAX_SUGGESTIONS } from '@/lib/aiSuggestionsLimits';
import { anthropic } from '@/lib/server/anthropic';
import { z } from 'zod';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';

export { MAX_SUGGESTION_TEXT_CHARS, MAX_SUGGESTIONS };

const SuggestionsSchema = z.object({
  suggestions: z
    .array(
      z.object({
        original: z.string().min(1),
        replacement: z.string().min(1),
        reason: z.string().min(1),
      })
    )
    .max(MAX_SUGGESTIONS),
});

export type AiSuggestion = z.infer<typeof SuggestionsSchema>['suggestions'][number];

const SYSTEM = `Olet suomenkielisen kaunokirjallisuuden kielentarkistaja.
Ehdota vain selkeitä korjauksia: kirjoitusvirheet, kielioppivirheet, kömpelöt ilmaukset ja toistot.
Älä muuta tarinan sisältöä, tyyliä tai henkilönimiä ilman hyvää syytä.
Jokaisen original-kentän on oltava täsmälleen sama merkkijono kuin annetussa tekstissä.
replacement on korjattu versio samasta kohdasta.
reason on lyhyt suomenkielinen selitys lukijalle.
Älä käytä ajatusviivaa tai en-viivaa reason-kentässä.
Jos korjattavaa ei ole, palauta tyhjä suggestions-lista.
Palauta vain JSON-muoto: {"suggestions":[{"original":"...","replacement":"...","reason":"..."}]}`;

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced?.[1]?.trim() ?? trimmed;
  return JSON.parse(raw);
}

/** Asks Claude for bounded correction suggestions for the given prose. */
export async function suggestCorrections(text: string): Promise<AiSuggestion[]> {
  const clipped = text.slice(0, MAX_SUGGESTION_TEXT_CHARS).trim();
  if (clipped.length < 2) return [];

  const client = anthropic();
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: SYSTEM,
    messages: [
      {
        role: 'user',
        content: `Tarkista tämä teksti ja ehdota enintään ${MAX_SUGGESTIONS} korjausta:\n\n${clipped}`,
      },
    ],
  });

  if (response.stop_reason === 'refusal') {
    throw new Error('Claude declined the request');
  }

  const textOut = response.content
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join('\n')
    .trim();
  if (!textOut) return [];

  const parsed = SuggestionsSchema.safeParse(extractJson(textOut));
  if (!parsed.success) {
    throw new Error('Invalid suggestions payload');
  }

  return parsed.data.suggestions.filter(
    item => item.original !== item.replacement && clipped.includes(item.original)
  );
}
