import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, Plus, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { PremiumNav } from "@/components/PremiumNav";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/agent")({
  head: () => ({
    meta: [
      { title: "AI Visa Agent — Internationvisa365" },
      { name: "description", content: "Ask anything about visas, documents, forms and application steps. Live answers from the Internationvisa365 visa agent." },
      { property: "og:title", content: "AI Visa Agent — Internationvisa365" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AgentPage,
});

type Msg = { id: string; role: "user" | "assistant"; content: string };

const CHIPS = [
  "Saudi Arabia work visa documents?",
  "Show me the Australia forms",
  "Serbia work permit processing time",
  "Steps to submit a visa application",
];

function AgentPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);

  async function send(text: string) {
    const body = text.trim();
    if (!body || busy) return;
    setErr(null);
    setInput("");
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: body };
    const replyId = crypto.randomUUID();
    setMessages((m) => [...m, userMsg, { id: replyId, role: "assistant", content: "" }]);
    setBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text().catch(() => "failed"));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, content: acc } : x)));
      }
      if (!acc.trim()) setErr("The agent returned an empty reply.");
    } catch (e) {
      setErr((e as Error).message.slice(0, 160));
      setMessages((m) => m.filter((x) => x.id !== replyId));
    }
    setBusy(false);
  }

  return (
    <div className="min-h-dvh bg-ambient pb-32">
      <AppHeader title="AI Visa Agent" subtitle={busy ? "Thinking…" : "Live · asks before acting"} />
      <main className="mx-auto w-full max-w-md px-4 pt-4">
        {messages.length === 0 && (
          <section className="glass rounded-3xl p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue">Internationvisa365 agent</p>
            <h1 className="mt-2 text-[1.5rem] font-extrabold leading-tight text-navy">Ask about any visa, form or document</h1>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Country rules, required papers, official forms and application steps. Anything that leaves this app needs your approval first.
            </p>
            <div className="mt-4 grid gap-2">
              {CHIPS.map((c) => (
                <button key={c} onClick={() => send(c)} className="rounded-2xl border bg-card px-3 py-2 text-left text-[0.8rem] font-medium text-navy transition active:scale-[0.99]">
                  {c}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-4 space-y-3">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "assistant" && (
                <span className="gradient-blue mr-2 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-card shadow-glow">
                  <Sparkles size={15} />
                </span>
              )}
              <div className={`max-w-[82%] rounded-3xl px-4 py-3 text-[0.86rem] leading-relaxed shadow-soft ${m.role === "user" ? "gradient-blue rounded-br-lg text-card" : "glass rounded-bl-lg text-foreground"}`}>
                {m.content ? (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                ) : (
                  <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 size={14} className="animate-spin" /> reading…</span>
                )}
              </div>
            </div>
          ))}
        </div>
        {err && <p className="mt-3 rounded-2xl bg-destructive/10 p-3 text-xs text-destructive">{err}</p>}
        <div ref={endRef} className="h-2" />
      </main>

      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] z-30 px-4">
        <form
          onSubmit={(e) => { e.preventDefault(); void send(input); }}
          className="lg-nav mx-auto flex max-w-md items-end gap-2 rounded-[26px] p-2"
        >
          <button type="button" aria-label="Attach" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground/5 text-navy transition active:scale-90">
            <Plus size={18} />
          </button>
          <textarea
            ref={areaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onInput={(e) => { const t = e.currentTarget; t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 120)}px`; }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }}
            rows={1}
            placeholder="Ask anything or command an edit…"
            aria-label="Message the agent"
            className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-base outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send"
            className="gradient-blue grid h-10 w-10 shrink-0 place-items-center rounded-full text-card shadow-glow transition active:scale-90 disabled:opacity-40"
          >
            {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowUp size={17} />}
          </button>
        </form>
      </div>
      <PremiumNav />
    </div>
  );
}
