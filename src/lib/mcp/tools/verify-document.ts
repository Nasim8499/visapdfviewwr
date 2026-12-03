import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { verifyDocument } from "../../visa-knowledge";

export default defineTool({
  name: "verify_visa_document",
  title: "Check a visa document against country rules",
  description: "Screen the text of a passport, bank statement, invitation or other visa document against the built-in rules for a destination country and report which requirements look covered, weak or missing.",
  inputSchema: {
    country: z.string().describe("Destination country slug, e.g. Australia, New_Zealand, Serbia."),
    text: z.string().min(20).max(20000).describe("Extracted text of the document to screen."),
    visaType: z.string().optional().describe("Visa category if known, e.g. Visitor visa."),
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
  handler: ({ country, text, visaType }) => {
    const result = verifyDocument({ country, text, visaType });
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
      structuredContent: { result },
      isError: !result.ok,
    };
  },
});
