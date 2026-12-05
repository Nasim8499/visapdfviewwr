// Country forms: official government PDFs where supplied, plus agency application forms.

export type FormKind = "official" | "agency";

export type OfficialForm = {
  country: string; code: string; file: string; url: string;
  pages: number; fillable: boolean; fields: number;
  kind?: FormKind;
  name?: string;
};

export const OFFICIAL_FORMS: OfficialForm[] = [
  { country: "Australia", code: "1005", file: "au_1005.pdf", url: "/docs/australia/au_1005.pdf", pages: 9, fillable: true, fields: 129, kind: "official" },
  { country: "Australia", code: "1006", file: "au_1006.pdf", url: "/docs/australia/au_1006.pdf", pages: 8, fillable: true, fields: 140, kind: "official" },
  { country: "Australia", code: "1149", file: "au_1149.pdf", url: "/docs/australia/au_1149.pdf", pages: 10, fillable: true, fields: 146, kind: "official" },
  { country: "Australia", code: "1282", file: "au_1282.pdf", url: "/docs/australia/au_1282.pdf", pages: 2, fillable: true, fields: 8, kind: "official" },
  { country: "Australia", code: "1383", file: "au_1383.pdf", url: "/docs/australia/au_1383.pdf", pages: 16, fillable: true, fields: 252, kind: "official" },
  { country: "Australia", code: "1414", file: "au_1414.pdf", url: "/docs/australia/au_1414.pdf", pages: 6, fillable: true, fields: 36, kind: "official" },
  { country: "Australia", code: "1415", file: "au_1415.pdf", url: "/docs/australia/au_1415.pdf", pages: 14, fillable: true, fields: 248, kind: "official" },
  { country: "Bahrain", code: "ATTACHMENT_GUIDE", file: "bh_attachment_guide.pdf", url: "/docs/bahrain/bh_attachment_guide.pdf", pages: 2, fillable: false, fields: 0, kind: "official" },
  { country: "Belarus", code: "VISA", file: "by_visa.pdf", url: "/docs/belarus/by_visa.pdf", pages: 2, fillable: true, fields: 60, kind: "official" },
  { country: "Fiji", code: "POLICE_CLEARANCE", file: "fj_police_clearance.pdf", url: "/docs/fiji/fj_police_clearance.pdf", pages: 1, fillable: false, fields: 0, kind: "official" },
  { country: "Fiji", code: "VISITOR", file: "fj_visitor.pdf", url: "/docs/fiji/fj_visitor.pdf", pages: 2, fillable: false, fields: 0, kind: "official" },
  { country: "Moldova", code: "HOST_INVITATION", file: "md_host_invitation.pdf", url: "/docs/moldova/md_host_invitation.pdf", pages: 1, fillable: false, fields: 0, kind: "official" },
  { country: "Moldova", code: "VISA", file: "md_visa.pdf", url: "/docs/moldova/md_visa.pdf", pages: 3, fillable: false, fields: 0, kind: "official" },
  { country: "New_Zealand", code: "1012", file: "nz_1012.pdf", url: "/docs/new-zealand/nz_1012.pdf", pages: 14, fillable: true, fields: 346, kind: "official" },
  { country: "New_Zealand", code: "1014", file: "nz_1014.pdf", url: "/docs/new-zealand/nz_1014.pdf", pages: 4, fillable: true, fields: 138, kind: "official" },
  { country: "New_Zealand", code: "1015", file: "nz_1015.pdf", url: "/docs/new-zealand/nz_1015.pdf", pages: 12, fillable: true, fields: 378, kind: "official" },
  { country: "New_Zealand", code: "1016", file: "nz_1016.pdf", url: "/docs/new-zealand/nz_1016.pdf", pages: 16, fillable: false, fields: 0, kind: "official" },
  { country: "New_Zealand", code: "1017", file: "nz_1017.pdf", url: "/docs/new-zealand/nz_1017.pdf", pages: 18, fillable: true, fields: 458, kind: "official" },
  { country: "New_Zealand", code: "1018", file: "nz_1018.pdf", url: "/docs/new-zealand/nz_1018.pdf", pages: 16, fillable: false, fields: 0, kind: "official" },
  { country: "New_Zealand", code: "1019", file: "nz_1019.pdf", url: "/docs/new-zealand/nz_1019.pdf", pages: 12, fillable: true, fields: 288, kind: "official" },
  { country: "New_Zealand", code: "1025", file: "nz_1025.pdf", url: "/docs/new-zealand/nz_1025.pdf", pages: 16, fillable: true, fields: 492, kind: "official" },
  { country: "New_Zealand", code: "1113", file: "nz_1113.pdf", url: "/docs/new-zealand/nz_1113.pdf", pages: 6, fillable: true, fields: 59, kind: "official" },
  { country: "Russia", code: "VISA", file: "ru_visa.pdf", url: "/docs/russia/ru_visa.pdf", pages: 3, fillable: false, fields: 0, kind: "official" },
  { country: "Serbia", code: "INVITATION", file: "rs_invitation.pdf", url: "/docs/serbia/rs_invitation.pdf", pages: 1, fillable: false, fields: 0, kind: "official" },
  { country: "Serbia", code: "VISA", file: "rs_visa.pdf", url: "/docs/serbia/rs_visa.pdf", pages: 2, fillable: false, fields: 0, kind: "official" },
  { country: "Singapore", code: "14A", file: "sg_14a.pdf", url: "/docs/singapore/sg_14a.pdf", pages: 4, fillable: true, fields: 118, kind: "official" },
  { country: "Turkey", code: "TR-VIS", name: "Visitor Visa Application", file: "tr_vis.pdf", url: "/docs/turkey/tr_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Turkey", code: "TR-BIZ", name: "Business Visitor Visa Application", file: "tr_biz.pdf", url: "/docs/turkey/tr_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Turkey", code: "TR-WRK", name: "Work Visa Application", file: "tr_wrk.pdf", url: "/docs/turkey/tr_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Australia", code: "AU-VIS", name: "Visitor Visa Application", file: "au_vis.pdf", url: "/docs/australia/au_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Australia", code: "AU-BIZ", name: "Business Visitor Visa Application", file: "au_biz.pdf", url: "/docs/australia/au_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Australia", code: "AU-WRK", name: "Work Visa Application", file: "au_wrk.pdf", url: "/docs/australia/au_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Serbia", code: "RS-VIS", name: "Visitor Visa Application", file: "rs_vis.pdf", url: "/docs/serbia/rs_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Serbia", code: "RS-BIZ", name: "Business Visitor Visa Application", file: "rs_biz.pdf", url: "/docs/serbia/rs_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Serbia", code: "RS-WRK", name: "Work Visa Application", file: "rs_wrk.pdf", url: "/docs/serbia/rs_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Singapore", code: "SG-VIS", name: "Visitor Visa Application", file: "sg_vis.pdf", url: "/docs/singapore/sg_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Singapore", code: "SG-BIZ", name: "Business Visitor Visa Application", file: "sg_biz.pdf", url: "/docs/singapore/sg_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Singapore", code: "SG-WRK", name: "Work Visa Application", file: "sg_wrk.pdf", url: "/docs/singapore/sg_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Malaysia", code: "MY-VIS", name: "Visitor Visa Application", file: "my_vis.pdf", url: "/docs/malaysia/my_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Malaysia", code: "MY-BIZ", name: "Business Visitor Visa Application", file: "my_biz.pdf", url: "/docs/malaysia/my_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Malaysia", code: "MY-WRK", name: "Work Visa Application", file: "my_wrk.pdf", url: "/docs/malaysia/my_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Saudi_Arabia", code: "SA-VIS", name: "Visitor Visa Application", file: "sa_vis.pdf", url: "/docs/saudi-arabia/sa_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Saudi_Arabia", code: "SA-BIZ", name: "Business Visitor Visa Application", file: "sa_biz.pdf", url: "/docs/saudi-arabia/sa_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Saudi_Arabia", code: "SA-WRK", name: "Work Visa Application", file: "sa_wrk.pdf", url: "/docs/saudi-arabia/sa_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Bahrain", code: "BH-VIS", name: "Visitor Visa Application", file: "bh_vis.pdf", url: "/docs/bahrain/bh_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Bahrain", code: "BH-BIZ", name: "Business Visitor Visa Application", file: "bh_biz.pdf", url: "/docs/bahrain/bh_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Bahrain", code: "BH-WRK", name: "Work Visa Application", file: "bh_wrk.pdf", url: "/docs/bahrain/bh_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "United_Arab_Emirates", code: "AE-VIS", name: "Visitor Visa Application", file: "ae_vis.pdf", url: "/docs/uae/ae_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "United_Arab_Emirates", code: "AE-BIZ", name: "Business Visitor Visa Application", file: "ae_biz.pdf", url: "/docs/uae/ae_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "United_Arab_Emirates", code: "AE-WRK", name: "Work Visa Application", file: "ae_wrk.pdf", url: "/docs/uae/ae_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Kuwait", code: "KW-VIS", name: "Visitor Visa Application", file: "kw_vis.pdf", url: "/docs/kuwait/kw_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Kuwait", code: "KW-BIZ", name: "Business Visitor Visa Application", file: "kw_biz.pdf", url: "/docs/kuwait/kw_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Kuwait", code: "KW-WRK", name: "Work Visa Application", file: "kw_wrk.pdf", url: "/docs/kuwait/kw_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Estonia", code: "EE-VIS", name: "Visitor Visa Application", file: "ee_vis.pdf", url: "/docs/estonia/ee_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Estonia", code: "EE-BIZ", name: "Business Visitor Visa Application", file: "ee_biz.pdf", url: "/docs/estonia/ee_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Estonia", code: "EE-WRK", name: "Work Visa Application", file: "ee_wrk.pdf", url: "/docs/estonia/ee_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Lithuania", code: "LT-VIS", name: "Visitor Visa Application", file: "lt_vis.pdf", url: "/docs/lithuania/lt_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Lithuania", code: "LT-BIZ", name: "Business Visitor Visa Application", file: "lt_biz.pdf", url: "/docs/lithuania/lt_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Lithuania", code: "LT-WRK", name: "Work Visa Application", file: "lt_wrk.pdf", url: "/docs/lithuania/lt_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Malta", code: "MT-VIS", name: "Visitor Visa Application", file: "mt_vis.pdf", url: "/docs/malta/mt_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Malta", code: "MT-BIZ", name: "Business Visitor Visa Application", file: "mt_biz.pdf", url: "/docs/malta/mt_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Malta", code: "MT-WRK", name: "Work Visa Application", file: "mt_wrk.pdf", url: "/docs/malta/mt_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Moldova", code: "MD-VIS", name: "Visitor Visa Application", file: "md_vis.pdf", url: "/docs/moldova/md_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Moldova", code: "MD-BIZ", name: "Business Visitor Visa Application", file: "md_biz.pdf", url: "/docs/moldova/md_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Moldova", code: "MD-WRK", name: "Work Visa Application", file: "md_wrk.pdf", url: "/docs/moldova/md_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Montenegro", code: "ME-VIS", name: "Visitor Visa Application", file: "me_vis.pdf", url: "/docs/montenegro/me_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Montenegro", code: "ME-BIZ", name: "Business Visitor Visa Application", file: "me_biz.pdf", url: "/docs/montenegro/me_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Montenegro", code: "ME-WRK", name: "Work Visa Application", file: "me_wrk.pdf", url: "/docs/montenegro/me_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Morocco", code: "MA-VIS", name: "Visitor Visa Application", file: "ma_vis.pdf", url: "/docs/morocco/ma_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Morocco", code: "MA-BIZ", name: "Business Visitor Visa Application", file: "ma_biz.pdf", url: "/docs/morocco/ma_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Morocco", code: "MA-WRK", name: "Work Visa Application", file: "ma_wrk.pdf", url: "/docs/morocco/ma_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "New_Zealand", code: "NZ-VIS", name: "Visitor Visa Application", file: "nz_vis.pdf", url: "/docs/new-zealand/nz_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "New_Zealand", code: "NZ-BIZ", name: "Business Visitor Visa Application", file: "nz_biz.pdf", url: "/docs/new-zealand/nz_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "New_Zealand", code: "NZ-WRK", name: "Work Visa Application", file: "nz_wrk.pdf", url: "/docs/new-zealand/nz_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Belarus", code: "BY-VIS", name: "Visitor Visa Application", file: "by_vis.pdf", url: "/docs/belarus/by_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Belarus", code: "BY-BIZ", name: "Business Visitor Visa Application", file: "by_biz.pdf", url: "/docs/belarus/by_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Belarus", code: "BY-WRK", name: "Work Visa Application", file: "by_wrk.pdf", url: "/docs/belarus/by_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Fiji", code: "FJ-VIS", name: "Visitor Visa Application", file: "fj_vis.pdf", url: "/docs/fiji/fj_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Fiji", code: "FJ-BIZ", name: "Business Visitor Visa Application", file: "fj_biz.pdf", url: "/docs/fiji/fj_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Fiji", code: "FJ-WRK", name: "Work Visa Application", file: "fj_wrk.pdf", url: "/docs/fiji/fj_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Russia", code: "RU-VIS", name: "Visitor Visa Application", file: "ru_vis.pdf", url: "/docs/russia/ru_vis.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Russia", code: "RU-BIZ", name: "Business Visitor Visa Application", file: "ru_biz.pdf", url: "/docs/russia/ru_biz.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
  { country: "Russia", code: "RU-WRK", name: "Work Visa Application", file: "ru_wrk.pdf", url: "/docs/russia/ru_wrk.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
];

/** Agency-wide forms that apply to every destination. */
export const GLOBAL_FORMS: OfficialForm[] = [
  { country: "All", code: "REC", name: "Worker recruitment & employer offer", file: "worker_recruitment.pdf", url: "/docs/global/worker_recruitment.pdf", pages: 2, fillable: false, fields: 0, kind: "agency" },
];

export const officialFormsForCountry = (slug: string) =>
  OFFICIAL_FORMS.filter((f) => f.country === slug && (f.kind ?? "official") === "official");

export const agencyFormsForCountry = (slug: string) => [
  ...OFFICIAL_FORMS.filter((f) => f.country === slug && f.kind === "agency"),
  ...GLOBAL_FORMS,
];

export const formsForCountry = (slug: string) => [...officialFormsForCountry(slug), ...agencyFormsForCountry(slug)];

export const FORM_COUNTRIES = [...new Set(OFFICIAL_FORMS.map((f) => f.country))];
