import { z } from "zod";

export const ProductOutputSchema = z.object({
  userStory: z.string().describe("Historia de usuario en formato estándar"),
  acceptanceCriteria: z
    .array(z.string())
    .min(3)
    .describe("Criterios de aceptación verificables"),
  outOfScope: z
    .array(z.string())
    .describe("Elementos explícitamente fuera de alcance"),
  assumptions: z.array(z.string()).describe("Supuestos del análisis"),
  openQuestions: z
    .array(z.string())
    .describe("Preguntas abiertas para discovery"),
});

export type ProductOutput = z.infer<typeof ProductOutputSchema>;
