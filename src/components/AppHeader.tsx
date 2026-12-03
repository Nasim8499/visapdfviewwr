import { Link, useRouterState } from "@tanstack/react-router";
import { MessageSquare, ShieldCheck, Sparkles, Search, ArrowLeft } from "lucide-react";

const titles: Record<string, string> = {
  "/": "First Fly",
  "/agent": "AI Visa Agent",
  "/pricing": "Visa Pricing",
  "/approvals": "Approvals",
  "/connect": "Connect AI",
};

export function AppHeader({ title, subtitle, back }: { title?: string; subtitle?: string; back?: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const label = title ?? titles[path] ?? "First Fly";
  return (
    <header className="lg-glass sticky top-0 z-30 flex items-center gap-3 rounded-b-[26px] border-x-0 border-t-0 px-4 py-3 pt-[calc(env(safe-area-inset-top)+0.6rem)]">
      {back ? (
        <Link to={back} aria-label="Back" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground/5 text-navy transition active:scale-90">
          <ArrowLeft size={18} />
        </Link>
      ) : (
        <span className="gradient-blue grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-card shadow-glow">
          <Sparkles size={18} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.95rem] font-extrabold leading-tight text-navy">{label}</p>
        <p className="truncate text-[0.68rem] text-muted-foreground">{subtitle ?? "First Fly International · live"}</p>
      </div>
      <Link to="/agent" aria-label="AI agent" className="grid h-10 w-10 place-items-center rounded-full bg-foreground/5 text-navy transition active:scale-90">
        <MessageSquare size={17} />
      </Link>
      <Link to="/approvals" aria-label="Approvals" className="grid h-10 w-10 place-items-center rounded-full bg-foreground/5 text-navy transition active:scale-90">
        <ShieldCheck size={17} />
      </Link>
    </header>
  );
}
