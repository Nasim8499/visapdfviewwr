import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { db, hasNeon, logChange } from "./neon.server";

export type LiveCase = {
  id: string;
  user_id: string;
  applicant_name: string;
  passport_no: string | null;
  country_slug: string;
  visa_type: string;
  status: string;
  updated_at: string;
};

export type LiveDoc = {
  id: string;
  country_slug: string;
  title: string;
  doc_type: string | null;
  storage_path: string | null;
  file_name: string | null;
  created_at: string;
};

async function assertAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Only admins can change country documents.");
}

export const liveStatus = createServerFn({ method: "GET" }).handler(async () => ({ neon: hasNeon }));

export const listCountryDocs = createServerFn({ method: "POST" })
  .inputValidator((data: { slug: string }) => ({ slug: String(data?.slug || "").slice(0, 80) }))
  .handler(async ({ data }) => {
    if (!hasNeon || !data.slug) return [] as LiveDoc[];
    const sql = db();
    return (await sql.query(
      "select id, country_slug, title, doc_type, storage_path, file_name, created_at from visapdf.country_documents where country_slug = $1 order by created_at desc",
      [data.slug],
    )) as LiveDoc[];
  });

export const addCountryDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { slug: string; title: string; docType?: string; storagePath?: string; fileName?: string }) => ({
    slug: String(data?.slug || "").slice(0, 80),
    title: String(data?.title || "").slice(0, 160),
    docType: data?.docType ? String(data.docType).slice(0, 60) : null,
    storagePath: data?.storagePath ? String(data.storagePath).slice(0, 300) : null,
    fileName: data?.fileName ? String(data.fileName).slice(0, 200) : null,
  }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (!hasNeon) throw new Error("Database not connected yet.");
    if (!data.slug || !data.title) throw new Error("Country and title are required.");
    const sql = db();
    const rows = (await sql.query(
      "insert into visapdf.country_documents (country_slug, title, doc_type, storage_path, file_name, uploaded_by) values ($1,$2,$3,$4,$5,$6) returning id, country_slug, title, doc_type, storage_path, file_name, created_at",
      [data.slug, data.title, data.docType, data.storagePath, data.fileName, context.userId],
    )) as LiveDoc[];
    await logChange("country_document", "created", rows[0]?.id ?? null, context.userId, { slug: data.slug, title: data.title });
    return rows[0];
  });

export const removeCountryDoc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: string }) => ({ id: String(data?.id || "") }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (!hasNeon || !data.id) throw new Error("Nothing to remove.");
    const sql = db();
    await sql.query("delete from visapdf.country_documents where id = $1", [data.id]);
    await logChange("country_document", "deleted", data.id, context.userId, {});
    return { ok: true };
  });

export const listCases = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!hasNeon) return [] as LiveCase[];
    const sql = db();
    return (await sql.query(
      "select id, user_id, applicant_name, passport_no, country_slug, visa_type, status, updated_at from visapdf.applicant_cases where user_id = $1 order by updated_at desc",
      [context.userId],
    )) as LiveCase[];
  });

export const upsertCase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id?: string; applicantName: string; countrySlug: string; visaType: string; status?: string; passportNo?: string; notes?: string }) => data)
  .handler(async ({ data, context }) => {
    if (!hasNeon) throw new Error("Database not connected yet.");
    const sql = db();
    if (data.id) {
      const rows = (await sql.query(
        "update visapdf.applicant_cases set applicant_name=$2, country_slug=$3, visa_type=$4, status=coalesce($5,status), passport_no=$6, notes=$7 where id=$1 and user_id=$8 returning id",
        [data.id, data.applicantName, data.countrySlug, data.visaType, data.status ?? null, data.passportNo ?? null, data.notes ?? null, context.userId],
      )) as { id: string }[];
      await logChange("case", "updated", rows[0]?.id ?? data.id, context.userId, { status: data.status ?? null });
      return { id: rows[0]?.id ?? data.id };
    }
    const rows = (await sql.query(
      "insert into visapdf.applicant_cases (user_id, applicant_name, country_slug, visa_type, status, passport_no, notes) values ($1,$2,$3,$4,coalesce($5,'draft'),$6,$7) returning id",
      [context.userId, data.applicantName, data.countrySlug, data.visaType, data.status ?? null, data.passportNo ?? null, data.notes ?? null],
    )) as { id: string }[];
    await logChange("case", "created", rows[0]?.id ?? null, context.userId, { country: data.countrySlug });
    return { id: rows[0]?.id ?? null };
  });
