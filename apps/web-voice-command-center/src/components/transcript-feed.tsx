"use client";

import type { TranscriptEntry } from "@/lib/use-voice-session";
import { countSpeechTurns, formatTranscriptTime } from "@/lib/transcript-utils";
import { Button } from "@vetaui/atoms";
import { List, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

const ROLE_LABELS = {
  user: "OPERADOR",
  assistant: "F.R.I.D.A.Y.",
  system: "SISTEMA",
} as const;

export function TranscriptFeed({
  entries,
  onClear,
}: {
  entries: TranscriptEntry[];
  onClear?: () => void;
}) {
  const bottomRef = useRef<HTMLLIElement>(null);
  const speechEntries = entries.filter((e) => e.role !== "system");
  const systemEntries = entries.filter((e) => e.role === "system");
  const turnCount = countSpeechTurns(entries);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries]);

  return (
    <section className="hud-panel flex min-h-[520px] flex-col lg:min-h-[600px]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--friday-border)] px-4 py-3 sm:px-5">
        <div>
          <p className="text-label">Registro táctico</p>
          <h2 className="font-display text-base font-semibold tracking-wide text-[var(--friday-fg)]">
            Transmisión de voz
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[var(--friday-muted)]">
            {turnCount} {turnCount === 1 ? "turno" : "turnos"}
          </span>
          {onClear && entries.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<Trash2 className="size-3.5" />}
              onClick={onClear}
              className="!text-[var(--friday-fg-soft)]"
            >
              Limpiar
            </Button>
          )}
        </div>
      </header>

      <div className="transcript-scroll min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
        {entries.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center px-4 text-center">
            <List className="mb-3 size-12 text-[var(--friday-muted)] opacity-50" aria-hidden />
            <p className="font-display text-sm tracking-wide text-[var(--friday-fg-soft)]">
              Canal de voz inactivo
            </p>
            <p className="mt-2 max-w-xs font-mono text-[11px] leading-relaxed text-[var(--friday-muted)]">
              Inicia sesión y habla en español. Cada intervención aparecerá aquí como un
              único mensaje consolidado.
            </p>
          </div>
        ) : (
          <ul className="space-y-2" role="list">
            {systemEntries.map((entry) => (
              <TranscriptRow key={entry.id} entry={entry} />
            ))}
            {speechEntries.length > 0 && systemEntries.length > 0 && (
              <li className="transcript-divider">
                <span>CONVERSACIÓN</span>
              </li>
            )}
            {speechEntries.map((entry) => (
              <TranscriptRow
                key={entry.id}
                entry={entry}
                showCursor={!entry.final}
              />
            ))}
            <li ref={bottomRef} className="h-px" aria-hidden />
          </ul>
        )}
      </div>
    </section>
  );
}

function TranscriptRow({
  entry,
  showCursor,
}: {
  entry: TranscriptEntry;
  showCursor?: boolean;
}) {
  return (
    <li
      className={`transcript-row transcript-row--${entry.role}`}
      data-streaming={showCursor ? "true" : undefined}
    >
      <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="transcript-row__role">{ROLE_LABELS[entry.role]}</span>
        <time
          className="font-mono text-[10px] text-[var(--friday-muted)]"
          dateTime={new Date(entry.at).toISOString()}
        >
          {formatTranscriptTime(entry.at)}
        </time>
        {showCursor && (
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--friday-cyan)]">
            en vivo
          </span>
        )}
      </div>
      <p className="transcript-row__text">
        {entry.text}
        {showCursor && <span className="transcript-cursor">|</span>}
      </p>
    </li>
  );
}
