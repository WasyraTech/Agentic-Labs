import { z } from "zod";

export const ArchitectureOutputSchema = z.object({
  systemOverview: z
    .string()
    .describe("Visión técnica de alto nivel de la solución"),
  proposedComponents: z
    .array(z.string())
    .describe("Componentes o módulos propuestos"),
  integrationPoints: z
    .array(z.string())
    .describe("Integraciones con sistemas externos o APIs"),
  nonFunctionalRequirements: z
    .array(z.string())
    .describe("NFRs relevantes: rendimiento, seguridad, escalabilidad"),
});

export type ArchitectureOutput = z.infer<typeof ArchitectureOutputSchema>;
