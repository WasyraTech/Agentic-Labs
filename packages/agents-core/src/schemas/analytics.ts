import { z } from "zod";

export const TrackingEventSchema = z.object({
  eventName: z.string(),
  when: z.string().describe("Cuándo se dispara el evento"),
  properties: z.array(z.string()).describe("Propiedades sugeridas"),
});

export const AnalyticsOutputSchema = z.object({
  trackingEvents: z
    .array(TrackingEventSchema)
    .min(3)
    .describe("Eventos de analítica a instrumentar"),
  kpis: z.array(z.string()).min(2).describe("KPIs de negocio o producto"),
  successMetrics: z
    .array(z.string())
    .describe("Métricas de éxito de la feature"),
  dashboardNotes: z
    .array(z.string())
    .describe("Notas para dashboards o reportes"),
});

export type AnalyticsOutput = z.infer<typeof AnalyticsOutputSchema>;
