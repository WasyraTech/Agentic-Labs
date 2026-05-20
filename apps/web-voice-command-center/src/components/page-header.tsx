import { Languages, Mic, Radio, Zap } from "lucide-react";

const STATS = [
  { icon: Radio, label: "Motor", value: "3.1 Flash Live" },
  { icon: Mic, label: "Entrada", value: "PCM 16 kHz" },
  { icon: Zap, label: "Salida", value: "Audio 24 kHz" },
];

export function PageHeader() {
  return (
    <header className="animate-fade-up mb-6 space-y-5 border-b border-[var(--friday-border)] pb-6">
      <nav
        className="text-label flex flex-wrap items-center gap-x-2 gap-y-1"
        aria-label="Miga de pan"
      >
        <span>Agentic Labs</span>
        <span aria-hidden>/</span>
        <span>Lab 02</span>
        <span aria-hidden>/</span>
        <span className="text-[var(--friday-cyan)]">F.R.I.D.A.Y.</span>
      </nav>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-[clamp(1.75rem,4vw,2.5rem)] font-bold leading-none tracking-wide text-[var(--friday-fg)]">
            F.R.I.D.A.Y.
          </h2>
          <p className="text-sm leading-relaxed text-[var(--friday-fg-soft)] sm:text-base">
            Centro de mando por voz. Interfaz táctica inspirada en asistentes HUD — precisión,
            español forzado, respuesta en tiempo real.
          </p>
        </div>
        <div className="friday-status shrink-0" data-state="online">
          <Languages className="size-3.5" />
          Español activo
        </div>
      </div>

      <ul className="kpi-hud" role="list">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <li key={stat.label} className="kpi-hud__item">
              <div className="mb-1 flex items-center gap-2">
                <Icon className="size-3.5 text-[var(--friday-cyan)]" aria-hidden />
                <span className="text-label !text-[9px]">{stat.label}</span>
              </div>
              <p className="kpi-hud__value">{stat.value}</p>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
