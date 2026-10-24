// Official fillable forms per country (extracted from outputs_2.zip)
export interface VisaForm { file: string; title: string; no: number }
export const COUNTRY_FORMS: Record<string, VisaForm[]> = {
  "Bahrain": [
    {
      "file": "BHR-PDF-1-LMRA-Agency-Power-of-Attorney.pdf",
      "title": "LMRA Agency Power of Attorney",
      "no": 1
    },
    {
      "file": "BHR-PDF-2-Labour-Law-36-2012-Dual-Language-Contract.pdf",
      "title": "Labour Law 36 2012 Dual Language Contract",
      "no": 2
    },
    {
      "file": "BHR-PDF-3-LMRA-Work-Permit-Application-Employer-Declaration.pdf",
      "title": "LMRA Work Permit Application Employer Declaration",
      "no": 3
    },
    {
      "file": "BHR-PDF-4-Bahrainisation-Quota-Declaration.pdf",
      "title": "Bahrainisation Quota Declaration",
      "no": 4
    },
    {
      "file": "BHR-PDF-5-Medical-Fitness-CPR-Repatriation-Undertaking.pdf",
      "title": "Medical Fitness CPR Repatriation Undertaking",
      "no": 5
    }
  ],
  "Saudi_Arabia": [
    {
      "file": "KSA-PDF-1-Electronic-Wakala-Agency-Authorisation.pdf",
      "title": "Electronic Wakala Agency Authorisation",
      "no": 1
    },
    {
      "file": "KSA-PDF-2-Labour-Law-Bilingual-Employment-Contract.pdf",
      "title": "Labour Law Bilingual Employment Contract",
      "no": 2
    },
    {
      "file": "KSA-PDF-3-Embassy-Visa-Application-Employer-Endorsement.pdf",
      "title": "Embassy Visa Application Employer Endorsement",
      "no": 3
    },
    {
      "file": "KSA-PDF-4-GAMCA-Medical-Examination-Health-Declaration.pdf",
      "title": "GAMCA Medical Examination Health Declaration",
      "no": 4
    },
    {
      "file": "KSA-PDF-5-WPS-Salary-Iqama-Repatriation-Commitment.pdf",
      "title": "WPS Salary Iqama Repatriation Commitment",
      "no": 5
    }
  ],
  "Malaysia": [
    {
      "file": "MYS-PDF-1-KDN-Agency-Appointment-Power-of-Attorney.pdf",
      "title": "KDN Agency Appointment Power of Attorney",
      "no": 1
    },
    {
      "file": "MYS-PDF-2-Employment-Act-Dual-Language-Contract.pdf",
      "title": "Employment Act Dual Language Contract",
      "no": 2
    },
    {
      "file": "MYS-PDF-3-Calling-Visa-VDR-Supporting-Letter.pdf",
      "title": "Calling Visa VDR Supporting Letter",
      "no": 3
    },
    {
      "file": "MYS-PDF-4-FWCMS-Medical-Screening-Quota-Form.pdf",
      "title": "FWCMS Medical Screening Quota Form",
      "no": 4
    },
    {
      "file": "MYS-PDF-5-PERKESO-SOCSO-Registration-Repatriation-Guarantee.pdf",
      "title": "PERKESO SOCSO Registration Repatriation Guarantee",
      "no": 5
    }
  ],
  "Singapore": [
    {
      "file": "SGP-PDF-1-MOM-Recruitment-Agency-Authorization-Letter.pdf",
      "title": "MOM Recruitment Agency Authorization Letter",
      "no": 1
    },
    {
      "file": "SGP-PDF-2-MOM-Standard-Work-Permit-Employment-Contract.pdf",
      "title": "MOM Standard Work Permit Employment Contract",
      "no": 2
    },
    {
      "file": "SGP-PDF-3-In-Principle-Approval-IPA-Application-Form.pdf",
      "title": "In Principle Approval IPA Application Form",
      "no": 3
    },
    {
      "file": "SGP-PDF-4-Security-Bond-Medical-Insurance-Undertaking.pdf",
      "title": "Security Bond Medical Insurance Undertaking",
      "no": 4
    },
    {
      "file": "SGP-PDF-5-Workplace-Safety-Health-Orientation-Agreement.pdf",
      "title": "Workplace Safety Health Orientation Agreement",
      "no": 5
    }
  ],
  "Serbia": [
    {
      "file": "SRB-PDF-1-Agency-Representation-Power-of-Attorney.pdf",
      "title": "Agency Representation Power of Attorney",
      "no": 1
    },
    {
      "file": "SRB-PDF-2-Serbian-Labour-Code-Bilingual-Employment-Contract.pdf",
      "title": "Serbian Labour Code Bilingual Employment Contract",
      "no": 2
    },
    {
      "file": "SRB-PDF-3-Type-D-Visa-Application-Employer-Sponsor-Guarantee.pdf",
      "title": "Type D Visa Application Employer Sponsor Guarantee",
      "no": 3
    },
    {
      "file": "SRB-PDF-4-NES-Work-Permit-Application-Employer-Declaration.pdf",
      "title": "NES Work Permit Application Employer Declaration",
      "no": 4
    },
    {
      "file": "SRB-PDF-5-Health-Accommodation-Repatriation-Undertaking.pdf",
      "title": "Health Accommodation Repatriation Undertaking",
      "no": 5
    }
  ],
  "Turkey": [
    {
      "file": "TUR-PDF-1-Embassy-Power-of-Attorney.pdf",
      "title": "Embassy Power of Attorney",
      "no": 1
    },
    {
      "file": "TUR-PDF-2-Labour-Law-Dual-Language-Employment-Contract.pdf",
      "title": "Labour Law Dual Language Employment Contract",
      "no": 2
    },
    {
      "file": "TUR-PDF-3-CSGB-Work-Permit-Application-Sponsor-Guarantee.pdf",
      "title": "CSGB Work Permit Application Sponsor Guarantee",
      "no": 3
    },
    {
      "file": "TUR-PDF-4-Five-to-One-Employee-Ratio-Declaration.pdf",
      "title": "Five to One Employee Ratio Declaration",
      "no": 4
    },
    {
      "file": "TUR-PDF-5-Pre-Departure-Medical-Orientation-Undertaking.pdf",
      "title": "Pre Departure Medical Orientation Undertaking",
      "no": 5
    }
  ]
};
export const formUrl = (file: string) => `/docs/forms/${file}`;
export const filledSampleUrl = (file: string) => `/docs/forms/filled/${file}`;
