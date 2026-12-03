import { createFileRoute } from "@tanstack/react-router";
import { db } from "@/lib/neon.server";

async function sessionFrom(request: Request): Promise<{ id: string; email: string | null } | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return null;
  const res = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  const u = (await res.json()) as { id?: string; email?: string };
  return u.id ? { id: u.id, email: u.email ?? null } : null;
}

async function isAdmin(request: Request, session: { id: string; email: string | null }): Promise<boolean> {
  const allow = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (session.email && allow.includes(session.email.toLowerCase())) return true;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!url || !key || !token) return false;
  const res = await fetch(`${url}/rest/v1/user_roles?select=role&user_id=eq.${session.id}`, {
    headers: { apikey: key, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return false;
  const rows = (await res.json()) as { role?: string }[];
  return rows.some((r) => (r.role ?? "").toLowerCase() === "admin");
}

export async function handlePrices(request: Request) {
  const sql = db();

  if (request.method === "GET") {
    const rows = await sql`select country_slug, visa_type, amount, currency, note, updated_at
      from visapdf.visa_prices order by country_slug, visa_type`;
    return Response.json({ prices: rows, configured: rows.length > 0 });
  }

  const session = await sessionFrom(request);
  if (!session) return Response.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
  if (!(await isAdmin(request, session))) return Response.json({ error: "শুধু অ্যাডমিন প্রাইস বদলাতে পারে।" }, { status: 403 });

  let body: { country_slug?: string; visa_type?: string; amount?: number; currency?: string; note?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "ভুল অনুরোধ।" }, { status: 400 });
  }
  const amount = Number(body.amount);
  if (!body.country_slug || !body.visa_type || !Number.isFinite(amount) || amount < 0) {
    return Response.json({ error: "country_slug, visa_type আর সঠিক amount দরকার।" }, { status: 400 });
  }
  const currency = (body.currency ?? "USD").toUpperCase().slice(0, 3);
  const rows = await sql`insert into visapdf.visa_prices (country_slug, visa_type, amount, currency, note, updated_by)
    values (${body.country_slug}, ${body.visa_type}, ${amount}, ${currency}, ${body.note ?? null}, ${session.id})
    on conflict (country_slug, visa_type) do update
      set amount = excluded.amount, currency = excluded.currency, note = excluded.note,
          updated_by = excluded.updated_by, updated_at = now()
    returning country_slug, visa_type, amount, currency, note, updated_at`;
  await sql`insert into visapdf.change_log (entity, action, entity_id, user_id, payload)
    values ('visa_price', 'upsert', ${`${body.country_slug}:${body.visa_type}`}, ${session.id},
            ${JSON.stringify({ amount, currency })}::jsonb)`;
  return Response.json({ price: rows[0] });
}

export const Route = createFileRoute("/api/prices")({
  server: { handlers: { GET: ({ request }) => handlePrices(request), POST: ({ request }) => handlePrices(request) } },
});
