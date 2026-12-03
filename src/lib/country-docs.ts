import { supabase } from "@/integrations/supabase/client";
import { addCountryDoc, listCountryDocs as listDocsFn, removeCountryDoc } from "./live.functions";

export type CountryDoc = {
  id: string;
  country_slug: string;
  title: string;
  storage_path: string | null;
  file_name: string | null;
  created_at: string;
};

/** Files live in Supabase Storage; metadata and every write live in Neon. */
export async function countryDocUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from("country-docs").createSignedUrl(path, 3600);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function listCountryDocs(slug: string): Promise<CountryDoc[]> {
  try {
    return (await listDocsFn({ data: { slug } })) as CountryDoc[];
  } catch (error) {
    console.error("country docs", error);
    return [];
  }
}

export async function uploadCountryDoc(slug: string, title: string, file: File | Blob, fileName: string) {
  const safe = fileName.replace(/[^\w.-]+/g, "_");
  const path = `${slug}/${crypto.randomUUID()}-${safe}`;
  const { error: upErr } = await supabase.storage.from("country-docs").upload(path, file, { contentType: "application/pdf" });
  if (upErr) throw new Error("আপলোড ব্যর্থ হয়েছে — শুধু admin আপলোড করতে পারে।");
  try {
    const row = await addCountryDoc({ data: { slug, title: title.slice(0, 120), docType: "country", storagePath: path, fileName: safe } });
    return row as CountryDoc;
  } catch (error) {
    await supabase.storage.from("country-docs").remove([path]);
    throw new Error((error as Error).message || "ডকুমেন্ট সংরক্ষণ করা যায়নি।");
  }
}

export async function deleteCountryDoc(doc: CountryDoc) {
  if (doc.storage_path) await supabase.storage.from("country-docs").remove([doc.storage_path]);
  await removeCountryDoc({ data: { id: doc.id } });
}

export async function downloadCountryDoc(doc: CountryDoc) {
  const url = await countryDocUrl(doc.storage_path);
  if (!url) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = doc.file_name || "document.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
