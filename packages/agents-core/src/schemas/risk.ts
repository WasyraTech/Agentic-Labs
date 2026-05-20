import { z } from "zod";

export const RiskItemSchema = z.object({
  risk: z.string(),
  impact: z.enum(["bajo", "medio", "alto"]),
  mitigation: z.string(),
});

export const RiskOutputSchema = z.object({
  identifiedRisks: z
    .array(RiskItemSchema)
    .min(2)
    .describe("Riesgos identificados con impacto y mitigación"),
  complianceChecklist: z
    .array(z.string())
    .describe("Puntos de compliance o regulación a revisar"),
  dependencies: z
    .array(z.string())
    .describe("Dependencias externas o bloqueantes"),
});

export type RiskOutput = z.infer<typeof RiskOutputSchema>;
