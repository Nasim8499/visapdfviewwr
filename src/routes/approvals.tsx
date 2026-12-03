import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Play, ShieldCheck, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLive } from "@/hooks/use-live";

export const Route = createFileRoute("/approvals")({
  component: ApprovalsPage,
});

type Approval = {
  id: string;
  kind: string;
  title: string;
  payload: { url?: string };
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

async function authHeaders(): Promise<Record<string, string> | null> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;
  return { authorization: `Bearer ${token}`, "content-type": "application/json" };
}

function ApprovalsPage() {
  const { version, connected } = useLive();
  const [rows, setRows] = useState<Approval[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [url, setUrl] = useState("https://example.com");
  const [shot, setShot] = useState<{ id: string; image: string; title: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const headers = await authHeaders();
    if (!headers) return setRows([]);
    try {
      const res = await fetch("/api/approvals", { headers });
      const json = (await res.json()) as { approvals?: Approval[] };
      setRows(json.approvals ?? []);
    } catch {
      setRows([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, version]);

  async function call(body: Record<string, unknown>) {
    const headers = await authHeaders();
    if (!headers) throw new Error("লগইন প্রয়োজন।");
    const res = await fetch("/api/approvals", { method: "POST", headers, body: JSON.stringify(body) });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(json.error ?? "ব্যর্থ হয়েছে।");
    return json;
  }

  async function decide(id: string, decision: "approved" | "rejected") {
    setBusy(id);
    setErr(null);
    try {
      await call({ id, decision });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(null);
  }

  async function addPreview() {
    setErr(null);
    try {
      await call({ kind: "browser_preview", title: `Browser preview: ${url}`, payload: { url } });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function runPreview(a: Approval) {
    setBusy(a.id);
    setErr(null);
    setShot(null);
    try {
      const headers = await authHeaders();
      if (!headers) throw new Error("লগইন প্রয়োজন।");
      const res = await fetch("/api/browser-preview", {
        method: "POST",
        headers,
        body: JSON.stringify({ approvalId: a.id, url: a.payload?.url ?? url }),
      });
      const json = (await res.json()) as { ok?: boolean; image?: string; title?: string; reason?: string };
      if (!json.ok || !json.image) setErr(json.reason ?? "প্রিভিউ পাওয়া যায়নি।");
      else setShot({ id: a.id, image: json.image, title: json.title ?? "" });
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(null);
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="glass rounded-3xl p-5 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="gradient-blue grid h-11 w-11 place-items-center rounded-2xl text-card shadow-glow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-navy">Approvals</h1>
            <p className="text-xs text-muted-foreground">{connected ? "Live" : "Offline"} · agent actions wait here</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border bg-card p-3">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-muted-foreground">Request a browser preview</p>
          <div className="mt-2 flex gap-2">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="min-w-0 flex-1 rounded-xl border bg-background px-3 py-2 text-sm"
            />
            <button onClick={addPreview} className="gradient-blue rounded-xl px-3 py-2 text-xs font-bold text-card">Add</button>
          </div>
          <p className="mt-2 text-[0.68rem] text-muted-foreground">Agents cannot open a page until you approve the request below.</p>
        </div>

        {err && <p className="mt-3 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">{err}</p>}

        <div className="mt-4 space-y-2">
          {rows === null && <p className="text-sm text-muted-foreground">লোড হচ্ছে…</p>}
          {rows?.length === 0 && <p className="text-sm text-muted-foreground">কোনো অনুরোধ নেই।</p>}
          {rows?.map((a) => (
            <div key={a.id} className="rounded-2xl border bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy">{a.title}</p>
                  <p className="text-[0.68rem] text-muted-foreground">{a.kind} · {new Date(a.created_at).toLocaleString()}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${a.status === "approved" ? "bg-green-100 text-green-700" : a.status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                  {a.status}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {a.status === "pending" && (
                  <>
                    <button disabled={busy === a.id} onClick={() => decide(a.id, "approved")} className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1.5 text-xs font-bold text-white">
                      {busy === a.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve
                    </button>
                    <button disabled={busy === a.id} onClick={() => decide(a.id, "rejected")} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-navy">
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </>
                )}
                {a.status === "approved" && a.kind === "browser_preview" && (
                  <button disabled={busy === a.id} onClick={() => runPreview(a)} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1.5 text-xs font-bold text-card">
                    {busy === a.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run preview
                  </button>
                )}
              </div>
              {shot?.id === a.id && (
                <div className="mt-3">
                  <p className="text-[0.68rem] text-muted-foreground">Title: {shot.title || "—"}</p>
                  <img src={shot.image} alt="Browser preview" className="mt-1 w-full rounded-xl border" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
