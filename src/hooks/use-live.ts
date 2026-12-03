import { useEffect, useRef, useState } from "react";

export type LiveChange = { id: number; entity: string; action: string; entity_id: string | null; created_at: string };

/**
 * Subscribes to /api/live and returns the latest change plus a version counter.
 * Components refetch when `version` changes, so every tab stays in sync.
 */
export function useLive(onChange?: (change: LiveChange) => void) {
  const [version, setVersion] = useState(0);
  const [connected, setConnected] = useState(false);
  const handler = useRef(onChange);
  handler.current = onChange;

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") return;
    let source: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    const connect = () => {
      source = new EventSource("/api/live");
      source.onopen = () => setConnected(true);
      source.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as { type: string; changes?: LiveChange[] };
          if (data.type === "changes" && data.changes?.length) {
            setVersion((v) => v + 1);
            for (const change of data.changes) handler.current?.(change);
          }
        } catch { /* ignore malformed frames */ }
      };
      source.onerror = () => {
        setConnected(false);
        source?.close();
        retry = setTimeout(connect, 4000);
      };
    };
    connect();
    return () => {
      source?.close();
      if (retry) clearTimeout(retry);
    };
  }, []);

  return { version, connected };
}
