import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listCases from "./tools/list-cases";
import getCase from "./tools/get-case";
import createCase from "./tools/create-case";
import listVisaDocuments from "./tools/list-visa-documents";
import listCountries from "./tools/list-countries";
import verifyDocument from "./tools/verify-document";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "mobile-app-master",
  title: "Mobile App Master",
  version: "0.1.0",
  instructions:
    "First Fly International visa tools. Browse the signed-in user's applicant cases, read case details, open new draft cases, list the visa PDF templates and official forms per country, list destination countries with their visa types, and screen a document's text against country rules. Any action with an external effect (sending messages, payments, deleting records) must be confirmed by the user first.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listCases, getCase, createCase, listVisaDocuments, listCountries, verifyDocument],
});
