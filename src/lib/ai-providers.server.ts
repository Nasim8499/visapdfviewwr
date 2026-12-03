export type AiProvider = {
  id: "coarena" | "lovable";
  baseURL: string;
  apiKey: string;
  model: string;
  mode: "chat" | "responses";
};

const COARENA_KEYS = ["COARENA_API_KEY_3", "COARENA_API_KEY_2", "COARENA_API_KEY_1", "COARENA_API_KEY"];

function coarenaKey(): string | null {
  for (const name of COARENA_KEYS) {
    const v = process.env[name];
    if (v && v.length > 10) return v;
  }
  return null;
}

/** Coarena first (free tier, gpt-6-luna), Lovable gateway as fallback. */
export function resolveProvider(): AiProvider | null {
  const coarena = coarenaKey();
  if (coarena) {
    return {
      id: "coarena",
      baseURL: process.env.COARENA_BASE_URL || "https://coarena.ai/api/v1",
      apiKey: coarena,
      model: process.env.COARENA_MODEL || "gpt-6-luna",
      mode: "chat",
    };
  }
  const lovable = process.env.LOVABLE_API_KEY;
  if (lovable) {
    return {
      id: "lovable",
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: lovable,
      model: "openai/gpt-6-astra",
      mode: "responses",
    };
  }
  return null;
}

export function providerSummary(p: AiProvider) {
  return { provider: p.id, model: p.model };
}
