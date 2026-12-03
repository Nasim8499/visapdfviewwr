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

const KINDS = new Set(["browser_preview", "external_message", "payment", "delete", "credential"]);

export async function handleApprovals(request: Request) {
  const userId = await userIdFrom(request);
  if (!userId) return Response.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
  const sql = db();

  if (request.method === "GET") {
    const rows = await sql`select id, kind, title, payload, status, created_at, decided_at, result
      from visapdf.approvals where user_id = ${userId} order by created_at desc limit 50`;
    return Response.json({ approvals: rows });
  }

  let body: { kind?: string; title?: string; payload?: Record<string, unknown>; id?: string; decision?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "ভুল অনুরোধ।" }, { status: 400 });
  }

  if (body.id && body.decision) {
    if (body.decision !== "approved" && body.decision !== "rejected") {
      return Response.json({ error: "decision হবে approved বা rejected।" }, { status: 400 });
    }
    const rows = await sql`update visapdf.approvals set status = ${body.decision}, decided_at = now()
      where id = ${body.id} and user_id = ${userId} returning id, status, decided_at`;
    if (!rows.length) return Response.json({ error: "অনুরোধ পাওয়া যায়নি।" }, { status: 404 });
    await sql`insert into visapdf.change_log (entity, action, entity_id, user_id, payload)
      values ('approval', ${body.decision}, ${body.id}, ${userId}, ${JSON.stringify({ decision: body.decision })}::jsonb)`;
    return Response.json({ approval: rows[0] });
  }

  if (!body.kind || !KINDS.has(body.kind) || !body.title || body.title.length < 3) {
    return Response.json({ error: "kind আর title দরকার।" }, { status: 400 });
  }
  const rows = await sql`insert into visapdf.approvals (user_id, kind, title, payload)
    values (${userId}, ${body.kind}, ${body.title.slice(0, 160)}, ${JSON.stringify(body.payload ?? {})}::jsonb)
    returning id, kind, title, payload, status, created_at`;
  await sql`insert into visapdf.change_log (entity, action, entity_id, user_id, payload)
    values ('approval', 'created', ${rows[0].id as string}, ${userId}, ${JSON.stringify({ kind: body.kind, title: body.title })}::jsonb)`;
  return Response.json({ approval: rows[0] });
}

export const Route = createFileRoute("/api/approvals")({
  server: { handlers: { GET: ({ request }) => handleApprovals(request), POST: ({ request }) => handleApprovals(request) } },
});
