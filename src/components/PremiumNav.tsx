import { Link, useRouterState } from "@tanstack/react-router";
import { Bot, Globe2, Home, ShieldCheck, Wallet } from "lucide-react";

const items = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/pricing", label: "Prices", Icon: Wallet },
  { to: "/agent", label: "Agent", Icon: Bot, center: true },
  { to: "/approvals", label: "Approvals", Icon: ShieldCheck },
  { to: "/connect", label: "Connect", Icon: Globe2 },
];

export function PremiumNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 md:hidden">
      <div className="lg-nav mx-auto flex max-w-md items-end justify-between rounded-[28px] px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2">
        {items.map(({ to, label, Icon, center }) => {
          const active = to === "/" ? path === "/" : path.startsWith(to);
          if (center) {
            return (
              <Link key={to} to={to} className="flex flex-col items-center gap-1">
                <span className="gradient-blue -mt-7 grid h-14 w-14 place-items-center rounded-full text-card shadow-glow ring-4 ring-background/70 transition active:scale-95">
                  <Icon size={24} />
                </span>
                <span className="text-[0.62rem] font-bold text-navy">{label}</span>
              </Link>
            );
          }
          return (
            <Link key={to} to={to} className={`flex flex-1 flex-col items-center gap-1 py-1 transition ${active ? "text-blue" : "text-muted-foreground"}`}>
              <Icon size={20} />
              <span className={`text-[0.62rem] ${active ? "font-bold" : ""}`}>{label}</span>
              <span className={`h-0.5 w-6 rounded-full transition ${active ? "bg-blue" : "bg-transparent"}`} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
