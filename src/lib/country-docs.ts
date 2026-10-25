import { supabase } from "@/integrations/supabase/client";

export type CountryDoc = {
  id: string;
  country_slug: string;
  title: string;
  storage_path: string;
  file_name: string;
  created_at: string;
};

export async function countryDocUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from("country-docs").createSignedUrl(path, 3600);
  if (error || !data?.signedUrl) {
    console.error("signed url", error);
    return null;
  }
  return data.signedUrl;
}

export async function listCountryDocs(slug: string): Promise<CountryDoc[]> {
  const { data, error } = await supabase
    .from("country_documents")
    .select("id,country_slug,title,storage_path,file_name,created_at")
    .eq("country_slug", slug)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("country docs", error);
    return [];
  }
  return (data ?? []) as CountryDoc[];
}

export async function uploadCountryDoc(slug: string, title: string, file: File | Blob, fileName: string) {
  const safe = fileName.replace(/[^\w.-]+/g, "_");
  const path = `${slug}/${crypto.randomUUID()}-${safe}`;
  const { error: upErr } = await supabase.storage.from("country-docs").upload(path, file, { contentType: "application/pdf" });
  if (upErr) throw new Error("আপলোড ব্যর্থ হয়েছে — শুধু admin আপলোড করতে পারে।");
  const { data, error } = await supabase
    .from("country_documents")
    .insert({ country_slug: slug, title: title.slice(0, 120), storage_path: path, file_name: safe })
    .select("id,country_slug,title,storage_path,file_name,created_at")
    .single();
  if (error || !data) {
    await supabase.storage.from("country-docs").remove([path]);
    throw new Error("ডকুমেন্ট সংরক্ষণ করা যায়নি।");
  }
  return data as CountryDoc;
}

export async function deleteCountryDoc(doc: CountryDoc) {
  await supabase.storage.from("country-docs").remove([doc.storage_path]);
  const { error } = await supabase.from("country_documents").delete().eq("id", doc.id);
  if (error) throw new Error("মুছে ফেলা যায়নি।");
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
    a.download = doc.file_name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
