import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "admin" | "user";

export function useRole() {
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!alive) return;
      if (!data.user) {
        setRole(null);
        setLoading(false);
        return;
      }
      supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .then(({ data: rows, error }) => {
          if (!alive) return;
          if (error) console.error("role fetch", error);
          setRole(rows?.some((r) => r.role === "admin") ? "admin" : "user");
          setLoading(false);
        });
    });
    return () => {
      alive = false;
    };
  }, []);

  return { role, isAdmin: role === "admin", loading };
}
