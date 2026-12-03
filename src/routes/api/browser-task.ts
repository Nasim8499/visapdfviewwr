import { createFileRoute } from "@tanstack/react-router";
import { db } from "@/lib/neon.server";

async function userIdFrom(request: Request): Promise<string | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return null;
  const res = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  const u = (await res.json()) as { id?: string };
  return u.id ?? null;
}

export async function handleBrowserTask(request: Request) {
  const userId = await userIdFrom(request);
  if (!userId) return Response.json({ ok: false, reason: "লগইন প্রয়োজন।" }, { status: 401 });

  let body: { approvalId?: string; task?: string; maxSteps?: number };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ ok: false, reason: "ভুল অনুরোধ।" }, { status: 400 });
  }
  if (!body.approvalId || !body.task?.trim()) {
    return Response.json({ ok: false, reason: "approvalId আর task দরকার।" }, { status: 400 });
  }

  const sql = db();
  const rows = await sql`select id, status, kind from visapdf.approvals
    where id = ${body.approvalId} and user_id = ${userId} limit 1`;
  const approval = rows[0] as { status?: string; kind?: string } | undefined;
  if (!approval) return Response.json({ ok: false, reason: "অনুরোধ পাওয়া যায়নি।" }, { status: 404 });
  if (approval.status !== "approved") {
    return Response.json({ ok: false, reason: "এই কাজের জন্য অনুমোদন এখনো দেওয়া হয়নি।" }, { status: 403 });
  }

  const base = process.env.BROWSER_AGENT_URL;
  if (!base) {
    return Response.json({
      ok: false,
      reason: "ব্রাউজার এজেন্ট সার্ভিস কনফিগার করা নেই। BROWSER_AGENT_URL সিক্রেট যোগ করুন (services/browser-agent দেখুন)।",
    }, { status: 503 });
  }

  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/task`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ task: body.task.slice(0, 2000), max_steps: Math.min(Math.max(body.maxSteps ?? 12, 1), 30) }),
      signal: AbortSignal.timeout(320_000),
    });
    const data = (await res.json()) as Record<string, unknown>;
    await sql`update visapdf.approvals set result = ${JSON.stringify(data)}::jsonb where id = ${body.approvalId}`;
    return Response.json({ ok: res.ok && data.ok !== false, ...data });
  } catch (e) {
    const reason = (e as Error).name === "TimeoutError" ? "এজেন্ট সময়মতো শেষ হয়নি।" : (e as Error).message.slice(0, 200);
    return Response.json({ ok: false, reason }, { status: 502 });
  }
}

export const Route = createFileRoute("/api/browser-task")({
  server: { handlers: { POST: ({ request }) => handleBrowserTask(request) } },
});
