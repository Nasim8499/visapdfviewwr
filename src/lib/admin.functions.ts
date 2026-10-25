import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { COUNTRIES } from "@/lib/visa-data";

const PdfContentSchema = z.object({
  title: z.string(),
  subtitle: z.string().nullable(),
  sections: z.array(
    z.object({
      heading: z.string(),
      paragraphs: z.array(z.string()),
      bullets: z.array(z.string()),
    }),
  ),
  checklist: z.array(z.string()),
  note: z.string().nullable(),
});
export type PdfContent = z.infer<typeof PdfContentSchema>;

export const generateVisaPdfContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { countrySlug: string; docTitle: string; instructions?: string }) => {
    if (!COUNTRIES.some((c) => c.slug === input?.countrySlug)) throw new Error("Unknown country");
    if (typeof input.docTitle !== "string" || !input.docTitle.trim() || input.docTitle.length > 120) throw new Error("Invalid document title");
    return {
      countrySlug: input.countrySlug,
      docTitle: input.docTitle.trim(),
      instructions: typeof input.instructions === "string" ? input.instructions.slice(0, 1000) : "",
    };
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("শুধু admin PDF তৈরি করতে পারে।");

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("AI is not configured");
    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText, Output } = await import("ai");
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });

    const country = COUNTRIES.find((c) => c.slug === data.countrySlug)!;
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      system: `You are the document writer for First Fly International, a visa consultancy. Write a professional, print-ready information document in English titled "${data.docTitle}" for ${country.name}. Structure it with clear sections (short paragraphs and bullet points) and end with a practical checklist of required documents/steps. Keep facts general and safe; where fees or processing times are mentioned, say they must be verified with official sources. Do not invent specific personal data, case numbers or fake official seals. Total length: about one to two A4 pages.`,
      messages: [
        {
          role: "user",
          content: `Country: ${country.name} (${country.region}). Document title: ${data.docTitle}.${data.instructions ? ` Extra instructions from the admin: ${data.instructions}` : ""}`,
        },
      ],
      output: Output.object({ schema: PdfContentSchema }),
      maxRetries: 0,
      providerOptions: {
        openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] },
      },
    });
    try {
      return { content: await result.output };
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      console.error("generateVisaPdfContent failed", status, (e as Error).message);
      throw new Error(
        status === 429 ? "অনেক বেশি অনুরোধ — একটু পরে চেষ্টা করুন।" : status === 402 ? "AI ক্রেডিট শেষ — ক্রেডিট যোগ করুন।" : "PDF কনটেন্ট তৈরি করা যায়নি।",
      );
    }
  });
