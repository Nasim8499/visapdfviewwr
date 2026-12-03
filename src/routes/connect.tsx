import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Copy, Plug, ShieldCheck, Terminal } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/connect")({
  component: ConnectPage,
});

const clients = [
  {
    key: "gemini",
    label: "Gemini CLI",
    file: "~/.gemini/settings.json",
    build: (url: string) => ({
      mcpServers: {
        "first-fly-visa": { httpUrl: url, headers: {} },
      },
    }),
  },
  {
    key: "claude",
    label: "Claude Desktop",
    file: "claude_desktop_config.json",
    build: (url: string) => ({
      mcpServers: {
        "first-fly-visa": { type: "http", url, headers: {} },
      },
    }),
  },
  {
    key: "cursor",
    label: "Cursor",
    file: "~/.cursor/mcp.json",
    build: (url: string) => ({
      mcpServers: {
        "first-fly-visa": { url, transport: "http" },
      },
    }),
  },
  {
    key: "coarena",
    label: "Coarena agent",
    file: "agent config",
    build: (url: string) => ({
      tools: [{ type: "mcp", name: "first-fly-visa", endpoint: url }],
      model: { baseUrl: "https://coarena.ai/api/v1", model: "gpt-6-luna" },
    }),
  },
] as const;

function ConnectPage() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin || "https://your-app-url"}/mcp`;
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="glass rounded-3xl p-5 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="gradient-blue grid h-11 w-11 place-items-center rounded-2xl text-card shadow-glow">
            <Plug className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-navy">Connect your AI agent</h1>
            <p className="text-xs text-muted-foreground">One endpoint, any MCP client</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border bg-card p-3">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-muted-foreground">MCP server URL</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate text-sm font-semibold text-navy">{url}</code>
            <button
              onClick={() => copy("url", url)}
              className="gradient-blue inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-card"
            >
              {copied === "url" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === "url" ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-[0.68rem] text-muted-foreground">
            Auth uses the same sign-in as this app (OAuth). Tools: cases, countries, official forms and document screening.
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {clients.map((c) => {
            const json = JSON.stringify(c.build(url), null, 2);
            return (
              <div key={c.key} className="rounded-2xl border bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-blue" />
                    <p className="text-sm font-bold text-navy">{c.label}</p>
                  </div>
                  <button
                    onClick={() => copy(c.key, json)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-navy"
                  >
                    {copied === c.key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === c.key ? "Copied" : "Copy config"}
                  </button>
                </div>
                <p className="mt-1 text-[0.68rem] text-muted-foreground">{c.file}</p>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-navy/95 p-3 text-[0.68rem] leading-relaxed text-card">
{json}
                </pre>
              </div>
            );
          })}
        </div>

        <Link to="/approvals" className="mt-4 flex items-center justify-between rounded-2xl border bg-card p-3 text-sm font-bold text-navy">
          Pending approvals
          <span className="text-xs font-semibold text-blue">Open →</span>
        </Link>

        <div className="mt-4 rounded-2xl border border-blue/30 bg-blue/5 p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue" />
            <p className="text-sm font-bold text-navy">Approval gate</p>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Agents can read cases and screen documents freely. Sending messages, payments, deletions and any browser
            action wait for your approval inside this app before they run.
          </p>
        </div>
      </div>
    </div>
  );
}
