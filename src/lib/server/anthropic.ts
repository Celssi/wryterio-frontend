import Anthropic from '@anthropic-ai/sdk';

/** Shared Anthropic client. Uses ANTHROPIC_API_KEY (Secret Manager: AUTO_DM_ANTHROPIC_API_KEY). */
export function anthropic() {
  return new Anthropic();
}

export function anthropicConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}
