import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Loader2, Pencil, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { PremiumNav } from "@/components/PremiumNav";
import { supabase } from "@/integrations/supabase/client";
import { useLive } from "@/hooks/use-live";
import { COUNTRIES } from "@/lib/visa-data";

export const Route = createFileRoute("/_authenticated/pricing")({
  head: () => ({
    meta: [
      { title: "Visa pricing — First Fly International" },
      { name: "description", content: "Country-wise visa service fees, set by the agency. Payment needs admin approval before anything is charged." },
      { property: "og:title", content: "Visa pricing — First Fly International" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PricingPage,
});

type Price = { country_slug: string; visa_type: string; amount: string | number; currency: string; note: string | null };
const VISA_TYPES = ["Work Visa", "Work Permit", "Visitor Visa", "Sponsorship"] as const;

async function token() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

function PricingPage() {
  const [prices, setPrices] = useState<Price[] | null>(null);
  const [admin, setAdmin] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ amount: string; currency: string }>({ amount: "", currency: "USD" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/prices");
    const data = (await res.json()) as { prices?: Price[] };
    setPrices(data.prices ?? []);
    const { data: s } = await supabase.auth.getSession();
    const email = s.session?.user.email?.toLowerCase() ?? "";
    const allow = ["nasim@visahobe.com"];
    if (email && allow.includes(email)) setAdmin(true);
  }
  useEffect(() => { void load(); }, []);

  function priceFor(slug: string, type: string) {
    return prices?.find((p) => p.country_slug === slug && p.visa_type === type) ?? null;
  }

  async function save(slug: string, type: string) {
    setBusy(true);
    setMsg(null);
    try {
      const t = await token();
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "content-type": "application/json", ...(t ? { authorization: `Bearer ${t}` } : {}) },
        body: JSON.stringify({ country_slug: slug, visa_type: type, amount: Number(draft.amount), currency: draft.currency }),
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "save failed");
      setEditing(null);
      await load();
      setMsg("Price saved.");
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(false);
  }

  async function requestPayment(slug: string, type: string, p: Price) {
    setBusy(true);
    setMsg(null);
    try {
      const t = await token();
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "content-type": "application/json", ...(t ? { authorization: `Bearer ${t}` } : {}) },
        body: JSON.stringify({
          kind: "payment",
          title: `Pay ${p.currency} ${p.amount} — ${slug} ${type}`,
          payload: { country_slug: slug, visa_type: type, amount: p.amount, currency: p.currency },
        }),
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "request failed");
      setMsg("Payment request sent. Nothing is charged until it is approved.");
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="min-h-dvh bg-ambient pb-32">
      <AppHeader title="Visa pricing" subtitle={admin ? "Admin · you can edit fees" : "Set by the agency"} />
      <main className="mx-auto w-full max-w-md px-4 pt-4">
        <section className="glass rounded-3xl p-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue">Service fee</p>
          <h1 className="mt-2 text-[1.4rem] font-extrabold leading-tight text-navy">Country-wise visa fees</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {admin
              ? "Tap the pencil to set or change a fee. Changes go live for every device immediately."
              : "Fees are set by the agency. Paying always needs approval first, so nothing is charged silently."}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-foreground/5 px-3 py-1 text-[0.68rem] font-semibold text-navy">
            <ShieldCheck size={13} /> Payment gate is on
          </p>
        </section>

        {msg && <p className="mt-3 rounded-2xl bg-foreground/5 p-3 text-xs text-navy">{msg}</p>}
        {!prices && <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={15} className="animate-spin" /> Loading fees…</p>}

        <div className="mt-4 space-y-3">
          {prices && COUNTRIES.map((c) => (
            <section key={c.slug} className="rounded-3xl border bg-card p-4 shadow-soft">
              <div className="flex items-center gap-2">
                <img src={`/flags/${c.slug}.svg`} alt="" className="h-7 w-7 rounded-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/flags/_generic.svg"; }} />
                <h2 className="flex-1 text-sm font-extrabold text-navy">{c.name}</h2>
              </div>
              <ul className="mt-3 space-y-2">
                {VISA_TYPES.map((type) => {
                  const p = priceFor(c.slug, type);
                  const key = `${c.slug}:${type}`;
                  const isEditing = editing === key;
                  return (
                    <li key={type} className="flex items-center gap-2 rounded-2xl bg-foreground/[0.03] px-3 py-2">
                      <span className="flex-1 text-[0.78rem] font-medium text-navy">{type}</span>
                      {isEditing ? (
                        <>
                          <input value={draft.amount} onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))} inputMode="decimal" aria-label={`${c.name} ${type} amount`} className="w-20 rounded-xl border bg-card px-2 py-1 text-right text-sm" />
                          <input value={draft.currency} onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value.toUpperCase().slice(0, 3) }))} aria-label={`${c.name} ${type} currency`} className="w-14 rounded-xl border bg-card px-2 py-1 text-center text-sm" />
                          <button onClick={() => void save(c.slug, type)} disabled={busy} aria-label="Save price" className="gradient-blue grid h-8 w-8 place-items-center rounded-full text-card"><Check size={15} /></button>
                        </>
                      ) : (
                        <>
                          <span className="text-[0.8rem] font-bold text-navy">{p ? `${p.currency} ${p.amount}` : "—"}</span>
                          {admin && (
                            <button onClick={() => { setEditing(key); setDraft({ amount: p ? String(p.amount) : "", currency: p?.currency ?? "USD" }); }} aria-label={`Edit ${c.name} ${type}`} className="grid h-8 w-8 place-items-center rounded-full bg-foreground/5 text-navy"><Pencil size={14} /></button>
                          )}
                          {!admin && p && (
                            <button onClick={() => void requestPayment(c.slug, type, p)} disabled={busy} className="rounded-full bg-foreground/5 px-3 py-1 text-[0.68rem] font-semibold text-navy">Request</button>
                          )}
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <PremiumNav />
    </div>
  );
}
