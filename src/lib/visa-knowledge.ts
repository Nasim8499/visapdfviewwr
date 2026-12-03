export type DocRule = {
  key: string;
  label: string;
  /** words that usually appear on this document */
  markers: string[];
  note?: string;
};

export type CountryRules = {
  slug: string;
  name: string;
  visaTypes: string[];
  documents: DocRule[];
  notes: string[];
};

const COMMON: DocRule[] = [
  { key: "passport", label: "Passport bio page", markers: ["passport", "surname", "given name", "date of birth", "place of birth", "expiry", "nationality"] },
  { key: "photo", label: "Photograph", markers: ["photo", "photograph"] },
  { key: "bank", label: "Bank statement", markers: ["statement", "balance", "account", "transaction"] },
  { key: "insurance", label: "Travel insurance", markers: ["insurance", "policy", "coverage", "insured"] },
  { key: "flight", label: "Flight reservation", markers: ["itinerary", "flight", "booking", "reservation", "pnr"] },
  { key: "hotel", label: "Accommodation proof", markers: ["hotel", "accommodation", "booking", "reservation"] },
];

export const COUNTRY_RULES: CountryRules[] = [
  {
    slug: "Australia",
    name: "Australia",
    visaTypes: ["Visitor visa (600)", "Work visa", "Work permit", "Sponsorship"],
    documents: [...COMMON, { key: "police", label: "Police clearance", markers: ["police", "clearance", "character"] }, { key: "medical", label: "Medical certificate", markers: ["medical", "health", "examination"] }, { key: "employment", label: "Employment agreement", markers: ["employment", "contract", "employer", "salary"] }],
    notes: ["Department of Home Affairs decides; ImmiAccount is the only lodgement channel.", "Check subclass and stream before assessing documents."],
  },
  {
    slug: "New_Zealand",
    name: "New Zealand",
    visaTypes: ["Visitor visa", "Accredited Employer Work Visa", "Work permit", "Sponsorship"],
    documents: [...COMMON, { key: "police", label: "Police certificate", markers: ["police", "certificate", "character"] }, { key: "medical", label: "Medical certificate", markers: ["medical", "chest", "x-ray", "health"] }, { key: "employment", label: "Employment agreement", markers: ["employment", "agreement", "employer", "wage", "hours"] }],
    notes: ["INZ 1015 and the AEWV job check are separate steps.", "Employment agreement must state hours, wage and duration."],
  },
  {
    slug: "Singapore",
    name: "Singapore",
    visaTypes: ["Entry visa", "Business visa (Form 14A)", "Work pass"],
    documents: [...COMMON, { key: "form14a", label: "Form 14A", markers: ["form 14a", "14a", "application for entry visa"] }, { key: "loi", label: "Letter of introduction (V39A)", markers: ["v39a", "letter of introduction", "loi"] }],
    notes: ["Local contact submits Form 14A through SAVE.", "Business visits usually need V39A from a Singapore-registered contact."],
  },
  {
    slug: "Serbia",
    name: "Serbia",
    visaTypes: ["National visa (D)", "Tourist visa (C)"],
    documents: [...COMMON, { key: "invitation", label: "Invitation letter", markers: ["invitation", "host", "guarantee"] }, { key: "notary", label: "Notarised guarantee", markers: ["notary", "notarised", "guarantee"] }],
    notes: ["Invitation letters must be certified by the competent authority.", "Bank statement sufficiency is assessed by the consulate."],
  },
  {
    slug: "Moldova",
    name: "Moldova",
    visaTypes: ["Short stay visa", "Long stay visa"],
    documents: [...COMMON, { key: "invitation", label: "Invitation approval", markers: ["invitation", "approval", "bureau", "migration"] }, { key: "medical", label: "Medical fitness", markers: ["medical", "fitness", "health"] }],
    notes: ["Long stay applications need an approved invitation from the Migration Bureau."],
  },
  {
    slug: "Bahrain",
    name: "Bahrain",
    visaTypes: ["Visit visa", "Work visa", "Work permit"],
    documents: [...COMMON, { key: "lmra", label: "LMRA permit", markers: ["lmra", "work permit", "labour", "power of attorney"] }, { key: "employment", label: "Employment contract", markers: ["contract", "employer", "salary", "labour law"] }],
    notes: ["Work permits route through LMRA, not the embassy.", "Labour Law 36/2012 governs the contract wording."],
  },
  {
    slug: "Fiji",
    name: "Fiji",
    visaTypes: ["Visitor permit", "Work permit"],
    documents: [...COMMON, { key: "police", label: "Police clearance", markers: ["police", "clearance"] }, { key: "medical", label: "Medical report", markers: ["medical", "health"] }],
    notes: ["Immigration Department issues permits; payment is required inside the 72 hour window."],
  },
  {
    slug: "Belarus",
    name: "Belarus",
    visaTypes: ["Short term visa", "Transit visa"],
    documents: [...COMMON, { key: "insurance", label: "Belarusian insurance policy", markers: ["insurance", "belarus", "policy"] }, { key: "voucher", label: "Tourist voucher / petition", markers: ["voucher", "petition", "tourist"] }],
    notes: ["Insurance must be issued by a Belarusian insurer.", "Transit visas need onward tickets and a destination visa."],
  },
  {
    slug: "Russia",
    name: "Russia",
    visaTypes: ["Tourist visa", "Business visa", "Work visa"],
    documents: [...COMMON, { key: "invitation", label: "Visa invitation", markers: ["invitation", "telex", "voucher"] }, { key: "insurance", label: "Insurance", markers: ["insurance", "policy"] }],
    notes: ["Invitations must come from an accredited host or the migration service."],
  },
];

export const rulesFor = (slug: string) => COUNTRY_RULES.find((c) => c.slug === slug) ?? null;

export type VerificationFinding = {
  key: string;
  label: string;
  status: "found" | "missing" | "weak";
  matched: string[];
};

/** Heuristic check: does the supplied document text carry the usual markers for each required document? */
export function verifyDocument(input: { country: string; text: string; visaType?: string }) {
  const rules = rulesFor(input.country);
  const text = (input.text || "").toLowerCase();
  if (!rules) {
    return {
      ok: false,
      country: input.country,
      error: "এই দেশের জন্য বিল্ট-ইন নিয়ম এখনো যোগ করা হয়নি।",
      findings: [] as VerificationFinding[],
      notes: [] as string[],
      source: "internal-rules" as const,
      disclaimer: "Rules are internal guidance, not an embassy decision. Verify with the official portal before submitting.",
    };
  }
  const findings: VerificationFinding[] = rules.documents.map((d) => {
    const matched = d.markers.filter((m) => text.includes(m));
    const status: VerificationFinding["status"] = matched.length >= 3 ? "found" : matched.length > 0 ? "weak" : "missing";
    return { key: d.key, label: d.label, status, matched };
  });
  const found = findings.filter((f) => f.status === "found").length;
  return {
    ok: true,
    country: rules.name,
    visaType: input.visaType ?? null,
    score: Math.round((found / findings.length) * 100),
    findings,
    missing: findings.filter((f) => f.status !== "found").map((f) => f.label),
    notes: rules.notes,
    source: "internal-rules" as const,
    disclaimer: "Heuristic screen only. This is not an embassy approval and must be confirmed on the official portal.",
  };
}
