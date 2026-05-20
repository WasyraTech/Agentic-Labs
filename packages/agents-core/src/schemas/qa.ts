import { z } from "zod";

export const QaOutputSchema = z.object({
  testScenarios: z
    .array(z.string())
    .min(3)
    .describe("Escenarios de prueba en estilo Given/When/Then"),
  criticalPaths: z
    .array(z.string())
    .describe("Flujos críticos que deben cubrirse en QA"),
  regressionScope: z
    .array(z.string())
    .describe("Áreas de regresión a validar"),
  testDataNotes: z
    .array(z.string())
    .describe("Datos de prueba o mocks necesarios"),
});

export type QaOutput = z.infer<typeof QaOutputSchema>;
