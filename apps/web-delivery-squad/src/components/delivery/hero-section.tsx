import { Badge } from "@vetaui/atoms";
import { ArrowUpRight, Radio } from "lucide-react";

const METRICS = [
  { label: "Squad", value: "5 agentes" },
  { label: "Artefactos", value: "5 por run" },
  { label: "Export", value: "Markdown" },
];

export function HeroSection() {
  return (
    <header className="animate-fade-up relative space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="brand"
          emphasis="subtle"
          size="sm"
          className="border-[color-mix(in_oklch,var(--accent-cyan)_35%,transparent)]"
        >
          <span className="inline-flex items-center gap-1.5">
            <Radio className="size-3 text-[var(--accent-cyan)]" aria-hidden />
            Lab 01 · Live
          </span>
        </Badge>
        <span className="font-mono-label text-[var(--veta-fg-subtle)]">
          AI Delivery Squad
        </span>
      </div>

      <div className="space-y-4">
        <h1 className="font-display text-[clamp(2.25rem,6vw+0.5rem,3.75rem)] font-bold leading-[1.05] tracking-tight text-balance">
          Convierte ideas en{" "}
          <span className="gradient-text">artefactos de producto</span>
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-[var(--veta-fg-muted)] sm:text-lg">
          Command center con pipeline de agentes. Hoy el Product Agent entrega el
          paquete completo; QA, Architecture, Risk y Analytics llegan en próximas
          iteraciones.
        </p>
      </div>

      <ul
        className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3"
        role="list"
        aria-label="Métricas del laboratorio"
      >
        {METRICS.map((m, i) => (
          <li
            key={m.label}
            className={`glass-panel rounded-2xl px-4 py-3.5 ${i === 1 ? "animate-fade-up-delay-1" : i === 2 ? "animate-fade-up-delay-2" : ""}`}
          >
            <p className="font-mono-label text-[var(--veta-fg-subtle)]">{m.label}</p>
            <p className="mt-1 font-display text-lg font-semibold tracking-tight">
              {m.value}
            </p>
          </li>
        ))}
      </ul>

      <a
        href="#workspace"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--accent-cyan)] transition-opacity hover:opacity-80"
      >
        Ir al workspace
        <ArrowUpRight className="size-4" aria-hidden />
      </a>
    </header>
  );
}
