import { createFileRoute } from "@tanstack/react-router";
import { db } from "@/lib/neon.server";

type Body = { approvalId: string; url: string };

async function handle(request: Request) {
  const worker = process.env.BROWSER_RUN_URL;
  if (!worker) return Response.json({ ok: false, reason: "BROWSER_RUN_URL সেট করা নেই।" }, { status: 503 });
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ ok: false, reason: "ভুল অনুরোধ।" }, { status: 400 });
  }
  if (!body.approvalId || !/^https?:\/\//.test(body.url ?? "")) {
    return Response.json({ ok: false, reason: "approvalId আর http(s) URL দরকার।" }, { status: 400 });
  }
  const rows = await db()`select status from visapdf.approvals where id = ${body.approvalId}`;
  if (!rows.length || rows[0].status !== "approved") {
    return Response.json({ ok: false, reason: "এই কাজের জন্য অনুমোদন এখনো দেওয়া হয়নি।" }, { status: 403 });
  }
  try {
    const res = await fetch(`${worker.replace(/\/$/, "")}/task`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ session: `preview-${body.approvalId}`, task: `Open ${body.url} and report the page title` }),
    });
    if (!res.ok || !res.body) return Response.json({ ok: false, reason: `ব্রাউজার ওয়ার্কার ${res.status} ফিরিয়েছে।` }, { status: 502 });
    const text = await res.text();
    const images: string[] = [];
    let title = "";
    for (const line of text.split("\n")) {
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6).trim();
      if (!raw || raw === "[DONE]") continue;
      try {
        const ev = JSON.parse(raw) as { type?: string; image?: string; title?: string; detail?: string };
        if (ev.image) images.push(ev.image);
        if (ev.title) title = ev.title;
        if (ev.type === "error" && ev.detail) return Response.json({ ok: false, reason: String(ev.detail).slice(0, 200) }, { status: 502 });
      } catch {
        /* ignore malformed frames */
      }
    }
    if (!images.length) return Response.json({ ok: false, reason: "ওয়ার্কার কোনো স্ক্রিনশট দেয়নি।" }, { status: 502 });
    const image = images[images.length - 1];
    return Response.json({ ok: true, title, image: image.startsWith("data:") ? image : `data:image/jpeg;base64,${image}` });
  } catch (e) {
    return Response.json({ ok: false, reason: `ওয়ার্কারে পৌঁছানো যায়নি: ${String((e as Error).message).slice(0, 120)}` }, { status: 502 });
  }
}

export const Route = createFileRoute("/api/browser-preview")({
  server: { handlers: { POST: ({ request }) => handle(request) } },
});
