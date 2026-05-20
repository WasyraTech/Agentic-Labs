"use client";

import type { SquadAgentId } from "@/types/squad";
import { useEffect, useState } from "react";

const AGENT_LABELS: Record<SquadAgentId, string> = {
  product: "Product · Discovery",
  qa: "QA · Pruebas",
  architecture: "Architecture · Diseño",
  risk: "Risk · Compliance",
  analytics: "Analytics · Métricas",
};

const STEPS_BY_AGENT: Record<SquadAgentId, string[]> = {
  product: [
    "Analizando contexto de negocio…",
    "Redactando user story…",
    "Definiendo criterios de aceptación…",
  ],
  qa: [
    "Derivando escenarios de prueba…",
    "Identificando flujos críticos…",
    "Definiendo alcance de regresión…",
  ],
  architecture: [
    "Proponiendo componentes…",
    "Mapeando integraciones…",
    "Documentando NFRs…",
  ],
  risk: [
    "Evaluando riesgos operativos…",
    "Revisando compliance…",
    "Definiendo mitigaciones…",
  ],
  analytics: [
    "Instrumentando eventos…",
    "Definiendo KPIs…",
    "Preparando notas de dashboard…",
  ],
};

export function LoadingPipeline({ activeAgent }: { activeAgent: SquadAgentId }) {
  const steps = STEPS_BY_AGENT[activeAgent];
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    setStepIndex(0);
  }, [activeAgent]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((i) => (i + 1) % steps.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <section
      className="corp-card-elevated animate-fade-up space-y-5 p-5 sm:p-6"
      aria-busy="true"
      aria-label="Generando análisis del squad"
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-1 size-2 shrink-0 animate-pulse rounded-full bg-[var(--corp-accent)]"
          aria-hidden
        />
        <div className="min-w-0">
          <p className="text-label text-[var(--corp-accent)]">{AGENT_LABELS[activeAgent]}</p>
          <p className="text-sm font-medium text-[var(--veta-fg)]" aria-live="polite">
            {steps[stepIndex]}
          </p>
        </div>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-[var(--veta-bg-muted)]">
        <div className="loading-bar h-full rounded-full bg-[var(--corp-accent)]" />
      </div>

      <p className="text-xs text-[var(--veta-fg-muted)]">
        Ejecutando los 5 agentes en secuencia. Puede tardar 1–2 minutos.
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="skeleton-shimmer h-14 rounded-lg" />
        ))}
      </div>
      <div className="skeleton-shimmer h-28 rounded-lg" />
      <div className="skeleton-shimmer h-40 rounded-lg" />
    </section>
  );
}
