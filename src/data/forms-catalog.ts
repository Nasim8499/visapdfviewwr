// Generated from the supplied country form packs. Do not edit by hand.

export type OfficialForm = {
  country: string; code: string; file: string; url: string;
  pages: number; fillable: boolean; fields: number;
};

export const OFFICIAL_FORMS: OfficialForm[] = [
  { country: "Australia", code: "1005", file: "au_1005.pdf", url: "/docs/australia/au_1005.pdf", pages: 9, fillable: true, fields: 129 },
  { country: "Australia", code: "1006", file: "au_1006.pdf", url: "/docs/australia/au_1006.pdf", pages: 8, fillable: true, fields: 140 },
  { country: "Australia", code: "1149", file: "au_1149.pdf", url: "/docs/australia/au_1149.pdf", pages: 10, fillable: true, fields: 146 },
  { country: "Australia", code: "1282", file: "au_1282.pdf", url: "/docs/australia/au_1282.pdf", pages: 2, fillable: true, fields: 8 },
  { country: "Australia", code: "1383", file: "au_1383.pdf", url: "/docs/australia/au_1383.pdf", pages: 16, fillable: true, fields: 252 },
  { country: "Australia", code: "1414", file: "au_1414.pdf", url: "/docs/australia/au_1414.pdf", pages: 6, fillable: true, fields: 36 },
  { country: "Australia", code: "1415", file: "au_1415.pdf", url: "/docs/australia/au_1415.pdf", pages: 14, fillable: true, fields: 248 },
  { country: "Bahrain", code: "ATTACHMENT_GUIDE", file: "bh_attachment_guide.pdf", url: "/docs/bahrain/bh_attachment_guide.pdf", pages: 2, fillable: false, fields: 0 },
  { country: "Belarus", code: "VISA", file: "by_visa.pdf", url: "/docs/belarus/by_visa.pdf", pages: 2, fillable: true, fields: 60 },
  { country: "Fiji", code: "POLICE_CLEARANCE", file: "fj_police_clearance.pdf", url: "/docs/fiji/fj_police_clearance.pdf", pages: 1, fillable: false, fields: 0 },
  { country: "Fiji", code: "VISITOR", file: "fj_visitor.pdf", url: "/docs/fiji/fj_visitor.pdf", pages: 2, fillable: false, fields: 0 },
  { country: "Moldova", code: "HOST_INVITATION", file: "md_host_invitation.pdf", url: "/docs/moldova/md_host_invitation.pdf", pages: 1, fillable: false, fields: 0 },
  { country: "Moldova", code: "VISA", file: "md_visa.pdf", url: "/docs/moldova/md_visa.pdf", pages: 3, fillable: false, fields: 0 },
  { country: "New_Zealand", code: "1012", file: "nz_1012.pdf", url: "/docs/new-zealand/nz_1012.pdf", pages: 14, fillable: true, fields: 346 },
  { country: "New_Zealand", code: "1014", file: "nz_1014.pdf", url: "/docs/new-zealand/nz_1014.pdf", pages: 4, fillable: true, fields: 138 },
  { country: "New_Zealand", code: "1015", file: "nz_1015.pdf", url: "/docs/new-zealand/nz_1015.pdf", pages: 12, fillable: true, fields: 378 },
  { country: "New_Zealand", code: "1016", file: "nz_1016.pdf", url: "/docs/new-zealand/nz_1016.pdf", pages: 16, fillable: false, fields: 0 },
  { country: "New_Zealand", code: "1017", file: "nz_1017.pdf", url: "/docs/new-zealand/nz_1017.pdf", pages: 18, fillable: true, fields: 458 },
  { country: "New_Zealand", code: "1018", file: "nz_1018.pdf", url: "/docs/new-zealand/nz_1018.pdf", pages: 16, fillable: false, fields: 0 },
  { country: "New_Zealand", code: "1019", file: "nz_1019.pdf", url: "/docs/new-zealand/nz_1019.pdf", pages: 12, fillable: true, fields: 288 },
  { country: "New_Zealand", code: "1025", file: "nz_1025.pdf", url: "/docs/new-zealand/nz_1025.pdf", pages: 16, fillable: true, fields: 492 },
  { country: "New_Zealand", code: "1113", file: "nz_1113.pdf", url: "/docs/new-zealand/nz_1113.pdf", pages: 6, fillable: true, fields: 59 },
  { country: "Russia", code: "VISA", file: "ru_visa.pdf", url: "/docs/russia/ru_visa.pdf", pages: 3, fillable: false, fields: 0 },
  { country: "Serbia", code: "INVITATION", file: "rs_invitation.pdf", url: "/docs/serbia/rs_invitation.pdf", pages: 1, fillable: false, fields: 0 },
  { country: "Serbia", code: "VISA", file: "rs_visa.pdf", url: "/docs/serbia/rs_visa.pdf", pages: 2, fillable: false, fields: 0 },
  { country: "Singapore", code: "14A", file: "sg_14a.pdf", url: "/docs/singapore/sg_14a.pdf", pages: 4, fillable: true, fields: 118 },
];

export const formsForCountry = (slug: string) => OFFICIAL_FORMS.filter((f) => f.country === slug);

export const FORM_COUNTRIES = [...new Set(OFFICIAL_FORMS.map((f) => f.country))];

export const formCount = (slug: string) => formsForCountry(slug).length;
