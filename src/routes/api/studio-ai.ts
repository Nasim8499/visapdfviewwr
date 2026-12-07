import { createFileRoute } from "@tanstack/react-router";
import { resolveProvider } from "@/lib/ai-providers.server";

/** Server-side proxy for the PDF Generator365 studio page: keeps keys out of the browser. */
async function handleStudioAi(request: Request) {
  const provider = resolveProvider();
  if (!provider) return Response.json({ error: "AI is not configured on the server." }, { status: 503 });

  let body: { messages?: { role: string; content: string }[]; system?: string } = {};
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON body." }, { status: 400 }); }

  const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
  if (!messages.length) return Response.json({ error: "No messages supplied." }, { status: 400 });

  const system = body.system || "You are PDF Generator365, an expert visa and immigration documentation assistant. Answer concisely, cite official requirements only when certain, and never invent approvals, fees or dates.";

  try {
    const res = await fetch(`${provider.baseURL.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${provider.apiKey}` },
      body: JSON.stringify({ model: provider.model, temperature: 0.3, messages: [{ role: "system", content: system }, ...messages] }),
    });
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 200);
      return Response.json({ error: `AI provider returned ${res.status}`, detail }, { status: 502 });
    }
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return Response.json({ reply: data.choices?.[0]?.message?.content ?? "", provider: provider.id, model: provider.model });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}

export const Route = createFileRoute("/api/studio-ai")({
  server: { handlers: { POST: ({ request }) => handleStudioAi(request) } },
});
