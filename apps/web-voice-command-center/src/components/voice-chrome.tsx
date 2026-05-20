"use client";

import { Cpu, Globe } from "lucide-react";
import Link from "next/link";

export function VoiceChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="friday-shell flex min-h-dvh">
      <div className="friday-scanline" aria-hidden />

      <aside
        className="voice-sidebar hidden w-[272px] shrink-0 flex-col p-5 lg:flex"
        aria-label="Lab 02"
      >
        <Link href="/" className="group flex items-center gap-3">
          <span
            className="flex size-11 items-center justify-center rounded-sm border border-[var(--friday-cyan)] bg-[color-mix(in_oklch,var(--friday-cyan)_15%,transparent)] font-display text-xs font-bold tracking-widest text-[var(--friday-cyan)]"
            aria-hidden
          >
            AI
          </span>
          <span>
            <span className="font-display text-sm font-semibold tracking-wide text-[var(--friday-fg)]">
              F.R.I.D.A.Y.
            </span>
            <span className="text-label !text-[9px] !text-[var(--friday-muted)]">
              Lab 02 · Agentic Labs
            </span>
          </span>
        </Link>

        <div className="mt-8 space-y-4">
          <div className="hud-panel p-4">
            <p className="text-label mb-2">Sistema</p>
            <ul className="space-y-2 font-mono text-xs text-[var(--friday-fg-soft)]">
              <li className="flex items-center gap-2">
                <Cpu className="size-3.5 text-[var(--friday-cyan)]" />
                Gemini 3.1 Flash Live
              </li>
              <li className="flex items-center gap-2">
                <Globe className="size-3.5 text-[var(--friday-gold)]" />
                Idioma: español (prompt + voz)
              </li>
            </ul>
          </div>
          <p className="text-xs leading-relaxed text-[var(--friday-muted)]">
            Asistente táctico por voz. Habla siempre en español para evitar errores de
            transcripción.
          </p>
        </div>

        <p className="mt-auto font-mono text-[10px] text-[var(--friday-muted)]">
          :3001 · Lab 01 en :3000
        </p>
      </aside>

      <div className="relative z-[1] flex min-w-0 flex-1 flex-col">
        <header className="friday-topbar">
          <div>
            <p className="text-label">Laboratorio 02</p>
            <h1 className="font-display text-lg font-semibold tracking-wide text-[var(--friday-fg)]">
              Voice Command Center
            </h1>
          </div>
          <div className="friday-status" data-state="online">
            <span className="friday-status__dot size-1.5 rounded-full" />
            F.R.I.D.A.Y. online
          </div>
        </header>
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">{children}</main>
      </div>
    </div>
  );
}
