import Anthropic from "@anthropic-ai/sdk";

// Override via ANTHROPIC_MODEL env var. Default: Sonnet 4.6 (cheaper than Opus,
// fast enough for iterative interview practice).
export const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  client = new Anthropic({ apiKey });
  return client;
}

/**
 * Build the cached system prompt. The profile + rubric block is marked with
 * `cache_control: ephemeral` so repeat calls within a short window hit the
 * Anthropic prompt cache.
 */
export function buildSystemBlocks(profile: string, rubric: string) {
  return [
    {
      type: "text" as const,
      text: `You are an expert interview coach. The candidate's profile (from CLAUDE.md) follows. Use it to personalize tone, examples, and difficulty:\n\n---PROFILE---\n${profile}\n---END PROFILE---\n\n${rubric}`,
      cache_control: { type: "ephemeral" as const },
    },
  ];
}

/** Best-effort JSON extraction from an LLM response (handles ```json fences). */
export function extractJson<T>(raw: string): T {
  const fence = raw.match(/```json\s*([\s\S]*?)```/i) || raw.match(/```\s*([\s\S]*?)```/);
  const body = (fence ? fence[1] : raw).trim();
  const start = body.indexOf("{");
  const startArr = body.indexOf("[");
  let jsonStr = body;
  if (start !== -1 || startArr !== -1) {
    const s = startArr === -1 ? start : start === -1 ? startArr : Math.min(start, startArr);
    const endObj = body.lastIndexOf("}");
    const endArr = body.lastIndexOf("]");
    const e = Math.max(endObj, endArr);
    if (s !== -1 && e !== -1 && e > s) jsonStr = body.slice(s, e + 1);
  }
  return JSON.parse(jsonStr) as T;
}
