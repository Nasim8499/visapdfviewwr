import { useState } from "react";
import { PDFDocument, PDFTextField, PDFCheckBox } from "pdf-lib";
import { formUrl, type VisaForm } from "@/lib/visa-forms";

/** Common profile fields → PDF field-name aliases used across the official forms. */
export const PROFILE_FIELDS: { key: string; label: string; type?: string; aliases: string[] }[] = [
  { key: "worker_name", label: "Worker full name", aliases: ["worker_name", "worker_full_name", "employee_name", "full_name"] },
  { key: "passport_no", label: "Passport number", aliases: ["passport_no", "fin_passport_no"] },
  { key: "passport_expiry", label: "Passport expiry", type: "date", aliases: ["passport_expiry"] },
  { key: "date_of_birth", label: "Date of birth", type: "date", aliases: ["date_of_birth"] },
  { key: "nationality", label: "Nationality", aliases: ["nationality"] },
  { key: "gender", label: "Gender", aliases: ["gender", "sex"] },
  { key: "home_address", label: "Home address", aliases: ["home_address"] },
  { key: "job_title", label: "Job title", aliases: ["job_title", "occupation", "job_role"] },
  { key: "basic_salary", label: "Basic salary", aliases: ["basic_salary"] },
  { key: "employer_name", label: "Employer / company name", aliases: ["employer_name", "employer_name_en", "turkish_company_name"] },
  { key: "employer_rep", label: "Employer representative", aliases: ["employer_rep"] },
  { key: "company_address", label: "Company address", aliases: ["company_address", "employer_address"] },
  { key: "employer_phone", label: "Employer phone", aliases: ["employer_phone"] },
  { key: "employer_email", label: "Employer email", type: "email", aliases: ["employer_email"] },
  { key: "agency_name", label: "Agency name", aliases: ["agency_name"] },
  { key: "sign_place", label: "Place of signing", aliases: ["sign_place"] },
  { key: "sign_date", label: "Date of signing", type: "date", aliases: ["sign_date"] },
];

const STORE = "ffi-autofill-profile";

export async function fillForm(form: VisaForm, values: Record<string, string>) {
  const bytes = await fetch(formUrl(form.file)).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.arrayBuffer();
  });
  const pdf = await PDFDocument.load(bytes);
  const f = pdf.getForm();
  let filled = 0;
  for (const p of PROFILE_FIELDS) {
    const v = values[p.key]?.trim();
    if (!v) continue;
    for (const a of p.aliases) {
      const field = f.getFields().find((x) => x.getName() === a);
      if (field instanceof PDFTextField) {
        field.setText(v);
        filled++;
      } else if (field instanceof PDFCheckBox) field.check();
    }
  }
  return { bytes: await pdf.save(), filled };
}

export function FormAutofill({ form, countryName, onClose }: { form: VisaForm; countryName: string; onClose: () => void }) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "{}");
    } catch {
      return {};
    }
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function run(mode: "download" | "preview") {
    setBusy(true);
    setMsg(null);
    try {
      localStorage.setItem(STORE, JSON.stringify(values));
      const { bytes, filled } = await fillForm(form, values);
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      if (mode === "preview") setPreviewUrl(url);
      else {
        const a = document.createElement("a");
        a.href = url;
        a.download = form.file.replace(/\.pdf$/, "-FILLED.pdf");
        a.click();
      }
      setMsg(`${filled} field(s) filled automatically. Remaining fields stay editable in the PDF.`);
    } catch (e) {
      setMsg(`Could not fill: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/70 backdrop-blur-sm sm:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Auto-fill form">
      <div className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-card sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-navy">Auto-fill · {countryName}</p>
            <p className="truncate text-[0.7rem] text-muted-foreground">{form.title}</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-navy">Close</button>
        </div>
        {previewUrl ? (
          <div className="flex flex-1 flex-col">
            <iframe src={previewUrl} title="Filled preview" className="h-[65dvh] w-full bg-viewer" />
            <button onClick={() => setPreviewUrl(null)} className="m-3 rounded-xl border bg-muted py-2.5 text-sm font-bold text-navy">Back to details</button>
          </div>
        ) : (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            <p className="text-xs text-muted-foreground">Enter details once — they are remembered on this device and filled into every form.</p>
            {PROFILE_FIELDS.map((p) => (
              <label key={p.key} className="block">
                <span className="text-[0.7rem] font-semibold text-navy">{p.label}</span>
                <input
                  type={p.type ?? "text"}
                  value={values[p.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [p.key]: e.target.value })}
                  className="mt-0.5 w-full rounded-xl border bg-background px-3 py-2 text-sm text-navy outline-none focus:border-blue"
                />
              </label>
            ))}
          </div>
        )}
        {msg && <p className="px-4 pb-1 text-xs text-muted-foreground">{msg}</p>}
        <div className="flex gap-2 border-t p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          <button disabled={busy} onClick={() => run("preview")} className="flex-1 rounded-xl border bg-muted py-2.5 text-sm font-bold text-navy">Preview filled</button>
          <button disabled={busy} onClick={() => run("download")} className="gradient-blue flex-1 rounded-xl py-2.5 text-sm font-bold text-card shadow-glow">{busy ? "Filling…" : "Download filled"}</button>
        </div>
      </div>
    </div>
  );
}
