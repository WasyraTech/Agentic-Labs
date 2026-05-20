"use client";

import { FridayOrb } from "@/components/friday-orb";
import { TranscriptFeed } from "@/components/transcript-feed";
import { useVoiceSession } from "@/lib/use-voice-session";
import { Button } from "@vetaui/atoms";
import {
  Loader2,
  MicOff,
  Phone,
  PhoneOff,
  Send,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const QUICK_COMMANDS = [
  "¿Qué labs hay disponibles?",
  "Resume el estado del Delivery Squad",
  "Quiero analizar una feature de biometría",
  "Lista comandos que puedo dar por voz",
];

export function VoiceConsole() {
  const {
    status,
    error,
    transcript,
    connect,
    disconnect,
    startListening,
    stopListening,
    sendTextCommand,
    clearTranscript,
    isConnected,
  } = useVoiceSession();

  const [textInput, setTextInput] = useState("");

  async function handleConnect() {
    const ok = await connect();
    if (ok) toast.success("F.R.I.D.A.Y. en línea");
    else toast.error("No se pudo establecer enlace");
  }

  function handleDisconnect() {
    disconnect();
    toast.message("Enlace cerrado");
  }

  async function toggleMic() {
    if (status === "listening") {
      stopListening();
      toast.message("Micrófono en standby");
    } else {
      try {
        await startListening();
        toast.success("Escuchando — hable en español");
      } catch {
        toast.error("Micrófono no disponible");
      }
    }
  }

  function handleSendText() {
    const text = textInput.trim();
    if (!text || !isConnected) return;
    sendTextCommand(text);
    setTextInput("");
  }

  const statusState =
    status === "listening"
      ? "listening"
      : status === "connected"
        ? "online"
        : status === "connecting"
          ? "online"
          : undefined;

  const statusLabel: Record<string, string> = {
    idle: "Standby",
    connecting: "Sincronizando...",
    connected: "Enlace activo",
    listening: "Captando voz",
    error: "Fallo de enlace",
  };

  return (
    <div className="grid gap-5 xl:grid-cols-5 xl:gap-6">
      <section className="hud-panel space-y-5 p-5 xl:col-span-2 xl:p-6">
        <div>
          <p className="text-label">Control táctico</p>
          <h2 className="font-display text-lg font-semibold tracking-wide text-[var(--friday-fg)]">
            Enlace de voz
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {statusState ? (
            <div className="friday-status" data-state={statusState}>
              <span className="friday-status__dot size-1.5 rounded-full bg-current" />
              {statusLabel[status] ?? status}
            </div>
          ) : (
            <div className="friday-status">
              <span className="size-1.5 rounded-full bg-[var(--friday-muted)]" />
              {statusLabel[status] ?? status}
            </div>
          )}
          {status === "connecting" && (
            <Loader2 className="size-4 animate-spin text-[var(--friday-cyan)]" />
          )}
        </div>

        {error && (
          <p className="border border-[var(--friday-danger)] bg-[color-mix(in_oklch,var(--friday-danger)_12%,transparent)] px-3 py-2 font-mono text-xs text-[var(--friday-danger)]">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          {!isConnected ? (
            <Button
              type="button"
              variant="primary"
              className="min-h-[44px] flex-1 !rounded-sm !bg-[var(--friday-cyan)] !text-[#06080c] hover:!opacity-90"
              leftIcon={<Phone className="size-4" />}
              onClick={() => void handleConnect()}
              disabled={status === "connecting"}
            >
              Iniciar enlace
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                className="min-h-[44px] flex-1 !rounded-sm !border-[var(--friday-border)]"
                leftIcon={<PhoneOff className="size-4" />}
                onClick={handleDisconnect}
              >
                Cerrar enlace
              </Button>
              <Button
                type="button"
                variant={status === "listening" ? "primary" : "outline"}
                className={`min-h-[44px] flex-1 !rounded-sm ${
                  status === "listening"
                    ? "!bg-[var(--friday-gold)] !text-[#06080c]"
                    : "!border-[var(--friday-cyan)] !text-[var(--friday-cyan)]"
                }`}
                leftIcon={<MicOff className="size-4" />}
                onClick={() => void toggleMic()}
              >
                {status === "listening" ? "Standby mic" : "Transmitir"}
              </Button>
            </>
          )}
        </div>

        <div className="flex flex-col items-center border border-[var(--friday-border)] bg-[color-mix(in_oklch,var(--friday-elevated)_80%,transparent)] py-4">
          <FridayOrb
            active={status === "listening"}
            idle={!isConnected && status !== "connecting"}
          />
          <p className="mt-2 max-w-[220px] text-center font-mono text-[11px] text-[var(--friday-muted)]">
            {status === "listening"
              ? "Transmisión PCM 16 kHz · ES"
              : isConnected
                ? "Pulse Transmitir y hable en español"
                : "Inicie enlace para abrir WebSocket"}
          </p>
        </div>

        <div>
          <p className="text-label mb-2">Comandos rápidos</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                disabled={!isConnected}
                onClick={() => sendTextCommand(cmd)}
                className="friday-cmd"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendText()}
            disabled={!isConnected}
            placeholder="Comando escrito (español)"
            className="friday-input"
            lang="es"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="touch-target shrink-0 !rounded-sm !border-[var(--friday-cyan)]"
            disabled={!isConnected || !textInput.trim()}
            onClick={handleSendText}
            aria-label="Enviar comando"
          >
            <Send className="size-4 text-[var(--friday-cyan)]" />
          </Button>
        </div>
      </section>

      <div className="xl:col-span-3">
        <TranscriptFeed
          entries={transcript}
          onClear={isConnected ? clearTranscript : undefined}
        />
      </div>
    </div>
  );
}
