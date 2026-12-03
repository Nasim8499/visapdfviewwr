import { createFileRoute } from "@tanstack/react-router";
import { db, hasNeon } from "@/lib/neon.server";

/**
 * Server-sent events for the whole app: every write appends to visapdf.change_log,
 * and each connected tab receives the new rows within a second.
 */
export const Route = createFileRoute("/api/live")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!hasNeon) {
          return new Response("data: " + JSON.stringify({ type: "offline" }) + "\n\n", {
            headers: { "content-type": "text/event-stream", "cache-control": "no-cache" },
          });
        }
        const url = new URL(request.url);
        let lastId = Number(url.searchParams.get("since") || 0);
        const encoder = new TextEncoder();
        const sql = db();
        const stream = new ReadableStream({
          async start(controller) {
            let closed = false;
            request.signal.addEventListener("abort", () => { closed = true; });
            const send = (payload: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
            try {
              const start = await sql.query("select coalesce(max(id), 0) as id from visapdf.change_log");
              if (!lastId) lastId = Number(start[0]?.id ?? 0);
              send({ type: "ready", since: lastId });
            } catch {
              send({ type: "error", message: "change log unavailable" });
            }
            while (!closed) {
              await new Promise((r) => setTimeout(r, 2000));
              if (closed) break;
              try {
                const rows = await sql.query(
                  "select id, entity, action, entity_id, user_id, payload, created_at from visapdf.change_log where id > $1 order by id asc limit 50",
                  [lastId],
                );
                if (rows.length) {
                  lastId = Number(rows[rows.length - 1].id);
                  send({ type: "changes", changes: rows });
                } else {
                  controller.enqueue(encoder.encode(": ping\n\n"));
                }
              } catch {
                send({ type: "error", message: "poll failed" });
              }
            }
            try { controller.close(); } catch { /* already closed */ }
          },
        });
        return new Response(stream, {
          headers: { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive", "x-accel-buffering": "no" },
        });
      },
    },
  },
});
