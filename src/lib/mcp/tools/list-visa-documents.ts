import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { COUNTRIES } from "../../visa-data";
import { formsForCountry } from "../../../data/forms-catalog";

export default defineTool({
  name: "list_visa_documents",
  title: "List official visa application forms",
  description: "List the official visa application form PDFs attached to each destination country, with page counts, whether they are fillable and their download path on this site.",
  inputSchema: { country: z.string().optional().describe("Country name or slug to filter, e.g. Australia.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ country }) => {
    const f = country?.toLowerCase().replace(/[^a-z]/g, "");
    const list = COUNTRIES.filter((c) => !f || c.slug.toLowerCase().replace(/[^a-z]/g, "") === f || c.name.toLowerCase().replace(/[^a-z]/g, "") === f).map((c) => ({
      country: c.name,
      slug: c.slug,
      forms: formsForCountry(c.slug).map((x) => ({ code: x.code, pages: x.pages, fillable: x.fillable, fields: x.fields, url: x.url })),
    }));
    return { content: [{ type: "text", text: JSON.stringify(list) }], structuredContent: { countries: list } };
  },
});
