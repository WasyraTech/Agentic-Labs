import { Badge } from "@vetaui/atoms";
import { FileText, Layers, Timer } from "lucide-react";

const STATS = [
  { icon: Layers, label: "Agentes", value: "5 en roadmap" },
  { icon: FileText, label: "Entregables", value: "5 por análisis" },
  { icon: Timer, label: "Tiempo medio", value: "< 15 s" },
];

export function PageHeader() {
  return (
    <header className="animate-fade-up space-y-5 border-b border-[var(--corp-border-soft)] pb-5 sm:space-y-6 sm:pb-6">
      <nav
        className="text-label flex flex-wrap items-center gap-x-2 gap-y-1"
        aria-label="Miga de pan"
      >
        <span>Agentic Labs</span>
        <span aria-hidden className="text-[var(--corp-muted)]">/</span>
        <span>Lab 01</span>
        <span aria-hidden className="text-[var(--corp-muted)]">/</span>
        <span className="text-[var(--veta-fg)]">Delivery Squad</span>
      </nav>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand" emphasis="subtle" size="sm">
            Entorno productivo
          </Badge>
          <span className="text-label">MVP · Fintech &amp; Mobile</span>
        </div>

        <div className="max-w-3xl space-y-2">
          <h1 className="font-display text-[clamp(1.5rem,3.5vw+0.75rem,2.25rem)] font-semibold leading-tight tracking-tight text-balance text-[#f4f0ea]">
            Plataforma de entrega asistida por IA
          </h1>
          <p className="text-sm leading-relaxed text-[var(--veta-fg-muted)] sm:text-base">
            Estandariza el discovery de producto: de requerimiento de negocio a user
            story, criterios de aceptación y artefactos listos para comité de
            priorización.
          </p>
        </div>
      </div>

      <ul className="kpi-strip" role="list" aria-label="Indicadores operativos">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <li key={stat.label} className="corp-card--flat px-3 py-2.5 sm:px-4 sm:py-3">
              <div className="flex items-center gap-2">
                <Icon className="size-3.5 shrink-0 text-[var(--corp-accent-muted)]" aria-hidden />
                <span className="text-label !text-[10px]">{stat.label}</span>
              </div>
              <p className="mt-1 text-sm font-semibold tabular-nums text-[var(--veta-fg)]">
                {stat.value}
              </p>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
