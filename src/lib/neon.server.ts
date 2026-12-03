import { neon } from "@neondatabase/serverless";

/** Server-only Neon client. Tables live in the `visapdf` schema, so every query qualifies them. */
const url = process.env["DATABASE_URL"];

export const hasNeon = Boolean(url);

export function db() {
  if (!url) {
    throw new Error("DATABASE_URL is not configured. Add the Neon connection string in Project Settings → Secrets.");
  }
  return neon(url);
}

/** Append a change row so every open tab can react in real time. */
export async function logChange(entity: string, action: string, entityId: string | null, userId: string | null, payload: Record<string, unknown> = {}) {
  try {
    const sql = db();
    await sql.query("insert into visapdf.change_log (entity, action, entity_id, user_id, payload) values ($1,$2,$3,$4,$5::jsonb)", [entity, action, entityId, userId, JSON.stringify(payload)]);
  } catch {
    // realtime is best-effort; a failed log must never fail the write itself
  }
}
