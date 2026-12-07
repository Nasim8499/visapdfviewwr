import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, Globe2, Plus, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useLive } from "@/hooks/use-live";

const titles: Record<string, string> = {
  "/": "Internationvisa365",
  "/agent": "AI Visa Agent",
  "/pricing": "Visa Pricing",
  "/approvals": "Approvals",
  "/connect": "Connect AI",
  "/chat": "Visa Assistant",
};

function LivePill() {
  const { version } = useLive();
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (!version) return;
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 1400);
    return () => clearTimeout(t);
  }, [version]);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] transition-colors ${
        pulse ? "bg-emerald-500/15 text-emerald-700" : "bg-emerald-500/8 text-emerald-600"
      }`}
      aria-live="polite"
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      </span>
      {pulse ? "Synced" : "Live"}
    </span>
  );
}

type Props = { title?: string; subtitle?: string; back?: string; brand?: boolean; admin?: boolean };

export function AppHeader({ title, subtitle, back, brand, admin }: Props) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const label = title ?? titles[path] ?? "Internationvisa365";

  return (
    <header className="lg-glass sticky top-0 z-30 rounded-b-[26px] border-x-0 border-t-0 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.65rem)]">
      <div className="flex items-center gap-3">
        {back ? (
          <Link
            to={back}
            aria-label="Back"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy/[0.06] text-navy transition active:scale-90"
          >
            <ArrowLeft size={18} />
          </Link>
        ) : (
          <span className="gradient-blue grid h-10 w-10 shrink-0 place-items-center rounded-[14px] text-card shadow-glow ring-1 ring-white/40">
            <Globe2 size={19} strokeWidth={2.2} />
          </span>
        )}

        <div className="min-w-0 flex-1">
          {brand ? (
            <>
              <p className="font-display text-[1.02rem] font-extrabold leading-none tracking-tight text-navy">
                <span className="text-blue">Internation</span><span className="text-gold">visa365</span>
              </p>
              <p className="mt-1 truncate text-[0.66rem] text-muted-foreground">{subtitle ?? "Your Visa, Our Priority"}</p>
            </>
          ) : (
            <>
              <p className="truncate text-[0.95rem] font-extrabold leading-tight text-navy">{label}</p>
              <p className="mt-0.5 truncate text-[0.66rem] text-muted-foreground">{subtitle ?? "Internationvisa365"}</p>
            </>
          )}
        </div>

        <a
          href="/pdf-studio365.html"
          className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1.5 text-[0.68rem] font-bold text-card transition active:scale-95"
          aria-label="Open the document studio"
        >
          <Sparkles size={13} /> Studio
        </a>
        <LivePill />
        {admin && (
          <span className="rounded-full bg-navy px-2 py-1 text-[0.55rem] font-extrabold tracking-[0.14em] text-card">ADMIN</span>
        )}

        <Link
          to="/cases/new"
          aria-label="New applicant"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy/[0.06] text-navy transition active:scale-90"
        >
          <Plus size={18} />
        </Link>
        <Link
          to="/approvals"
          aria-label="Approvals"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy/[0.06] text-navy transition active:scale-90"
        >
          <ShieldCheck size={18} />
        </Link>
      </div>
    </header>
  );
}
