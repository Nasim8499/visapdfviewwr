import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { COUNTRIES } from "../../visa-data";
import { COUNTRY_RULES } from "../../visa-knowledge";
import { formsForCountry } from "../../../data/forms-catalog";

export default defineTool({
  name: "list_countries",
  title: "List destination countries",
  description: "List destination countries with the visa types supported, the required document set and how many official forms are attached.",
  inputSchema: { country: z.string().optional().describe("Country name or slug to filter, e.g. New_Zealand.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ country }) => {
    const q = (country ?? "").toLowerCase().replace(/[^a-z]/g, "");
    const list = COUNTRIES.filter((c) => !q || c.slug.toLowerCase().replace(/[^a-z]/g, "") === q || c.name.toLowerCase().replace(/[^a-z]/g, "") === q).map((c) => {
      const rules = COUNTRY_RULES.find((r) => r.slug === c.slug);
      return {
        country: c.name,
        slug: c.slug,
        region: c.region,
        visaTypes: rules?.visaTypes ?? [],
        requiredDocuments: rules?.documents.map((d) => d.label) ?? [],
        officialForms: formsForCountry(c.slug).map((f) => ({ code: f.code, pages: f.pages, fillable: f.fillable })),
        notes: rules?.notes ?? [],
      };
    });
    return { content: [{ type: "text", text: JSON.stringify(list) }], structuredContent: { countries: list } };
  },
});
