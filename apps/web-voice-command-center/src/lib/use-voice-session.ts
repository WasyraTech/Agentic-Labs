"use client";

import {
  VoiceAudioHandler,
  arrayBufferToBase64,
  base64ToArrayBuffer,
} from "@/lib/audio-handler";
import { formatLiveConnectionError } from "@/lib/live-error";
import { mergeTranscriptEntry } from "@/lib/transcript-utils";
import {
  GoogleGenAI,
  Modality,
  type LiveConnectConfig,
  type LiveServerMessage,
  type Session,
} from "@google/genai";
import { useCallback, useRef, useState } from "react";

export type TranscriptEntry = {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  at: number;
  final?: boolean;
};

export type VoiceSessionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "listening"
  | "error";

const CHUNK_MS = 250;

type VoiceCredentials = {
  token: string;
  model: string;
  mode: string;
  connectConfig?: LiveConnectConfig;
};

async function fetchVoiceCredentials(): Promise<VoiceCredentials> {
  const res = await fetch("/api/voice/token", { method: "POST" });
  const raw = await res.text();

  let data: VoiceCredentials & { error?: string };
  try {
    data = raw ? (JSON.parse(raw) as typeof data) : ({} as typeof data);
  } catch {
    throw new Error(
      raw?.slice(0, 200) || "Respuesta inválida del servidor (JSON vacío)",
    );
  }

  if (!res.ok) {
    throw new Error(data.error ?? "No se pudo obtener credenciales de voz");
  }

  if (!data.token || !data.model) {
    throw new Error("Credenciales incompletas del servidor");
  }

  return {
    token: data.token,
    model: data.model,
    mode: data.mode ?? "ephemeral",
    connectConfig: data.connectConfig,
  };
}

function buildLiveConfig(credentials: VoiceCredentials): LiveConnectConfig | undefined {
  if (credentials.mode !== "direct") return undefined;

  const base = credentials.connectConfig ?? {};
  return {
    ...base,
    responseModalities: [Modality.AUDIO],
  };
}

export function useVoiceSession() {
  const [status, setStatus] = useState<VoiceSessionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);

  const sessionRef = useRef<Session | null>(null);
  const audioRef = useRef<VoiceAudioHandler | null>(null);
  const chunkTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pcmBufferRef = useRef<Int16Array[]>([]);
  const connectingRef = useRef(false);
  const connectGenerationRef = useRef(0);
  const suppressCloseRef = useRef(false);

  const pushTranscript = useCallback(
    (role: TranscriptEntry["role"], text: string) => {
      if (role === "system") {
        const trimmed = text.trim();
        if (!trimmed) return;
        setTranscript((prev) => [
          ...prev,
          {
            id: `${Date.now()}-sys`,
            role: "system",
            text: trimmed,
            at: Date.now(),
            final: true,
          },
        ]);
        return;
      }
      setTranscript((prev) => mergeTranscriptEntry(prev, role, text));
    },
    [],
  );

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  const closeSession = useCallback((silent = false) => {
    suppressCloseRef.current = silent;
    try {
      sessionRef.current?.close();
    } catch {
      /* ignore */
    }
    sessionRef.current = null;
    suppressCloseRef.current = false;
  }, []);

  const flushAudioChunks = useCallback(() => {
    const session = sessionRef.current;
    if (!session || pcmBufferRef.current.length === 0) return;

    const totalLength = pcmBufferRef.current.reduce((n, b) => n + b.length, 0);
    const merged = new Int16Array(totalLength);
    let offset = 0;
    for (const chunk of pcmBufferRef.current) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    pcmBufferRef.current = [];

    session.sendRealtimeInput({
      audio: {
        data: arrayBufferToBase64(merged.buffer),
        mimeType: "audio/pcm;rate=16000",
      },
    });
  }, []);

  const handleServerMessage = useCallback(
    (message: LiveServerMessage) => {
      const content = message.serverContent;
      if (!content) return;

      if (content.interrupted) {
        audioRef.current?.stopPlayback();
      }

      if (content.inputTranscription?.text) {
        pushTranscript("user", content.inputTranscription.text);
      }
      if (content.outputTranscription?.text) {
        pushTranscript("assistant", content.outputTranscription.text);
      }

      if (content.turnComplete) {
        setTranscript((prev) => prev.map((e) => ({ ...e, final: true })));
      }

      const parts = content.modelTurn?.parts;
      if (parts) {
        for (const part of parts) {
          const inline = part.inlineData;
          if (inline?.data && inline.mimeType?.includes("audio")) {
            const raw =
              typeof inline.data === "string"
                ? base64ToArrayBuffer(inline.data)
                : inline.data;
            audioRef.current?.playPcm24k(raw);
          }
        }
      }
    },
    [pushTranscript],
  );

  const connect = useCallback(async (): Promise<boolean> => {
    if (connectingRef.current) return false;
    connectingRef.current = true;

    const generation = ++connectGenerationRef.current;
    setError(null);
    setStatus("connecting");

    try {
      closeSession(true);

      const credentials = await fetchVoiceCredentials();
      if (generation !== connectGenerationRef.current) return false;

      const ai = new GoogleGenAI({
        apiKey: credentials.token,
        httpOptions: { apiVersion: "v1alpha" },
      });

      const liveConfig = buildLiveConfig(credentials);

      const session = await ai.live.connect({
        model: credentials.model,
        config: liveConfig,
        callbacks: {
          onopen: () => {
            if (generation !== connectGenerationRef.current) return;
            setStatus("connected");
            pushTranscript(
              "system",
              "Enlace establecido · F.R.I.D.A.Y. operativa · responde en español.",
            );
          },
          onmessage: (msg) => {
            if (generation !== connectGenerationRef.current) return;
            handleServerMessage(msg);
          },
          onerror: (e) => {
            if (generation !== connectGenerationRef.current) return;
            setError(formatLiveConnectionError(e));
            setStatus("error");
          },
          onclose: (e) => {
            if (generation !== connectGenerationRef.current) return;
            if (suppressCloseRef.current) return;
            const reason = e?.reason?.trim();
            const code = e?.code;
            setStatus("idle");
            pushTranscript(
              "system",
              reason
                ? `Desconectado (${code ?? "?"}): ${reason}`
                : `Desconectado (código ${code ?? "?"})`,
            );
          },
        },
      });

      if (generation !== connectGenerationRef.current) {
        session.close();
        return false;
      }

      sessionRef.current = session;
      audioRef.current = new VoiceAudioHandler();
      return true;
    } catch (err) {
      if (generation === connectGenerationRef.current) {
        const msg = err instanceof Error ? err.message : "Error al conectar";
        setError(msg);
        setStatus("error");
      }
      return false;
    } finally {
      connectingRef.current = false;
    }
  }, [closeSession, handleServerMessage, pushTranscript]);

  const disconnect = useCallback(() => {
    connectGenerationRef.current += 1;

    if (chunkTimerRef.current) {
      clearInterval(chunkTimerRef.current);
      chunkTimerRef.current = null;
    }
    pcmBufferRef.current = [];
    audioRef.current?.dispose();
    audioRef.current = null;
    closeSession(true);
    setStatus("idle");
    pushTranscript("system", "Sesión finalizada.");
  }, [closeSession, pushTranscript]);

  const startListening = useCallback(async () => {
    if (!sessionRef.current || !audioRef.current) return;
    setStatus("listening");
    pcmBufferRef.current = [];

    await audioRef.current.startCapture((pcm) => {
      pcmBufferRef.current.push(new Int16Array(pcm));
    });

    chunkTimerRef.current = setInterval(flushAudioChunks, CHUNK_MS);
  }, [flushAudioChunks]);

  const stopListening = useCallback(() => {
    if (chunkTimerRef.current) {
      clearInterval(chunkTimerRef.current);
      chunkTimerRef.current = null;
    }
    flushAudioChunks();
    audioRef.current?.stopCapture();
    sessionRef.current?.sendRealtimeInput({ audioStreamEnd: true });
    if (sessionRef.current) setStatus("connected");
  }, [flushAudioChunks]);

  const sendTextCommand = useCallback(
    (text: string) => {
      if (!sessionRef.current) return;
      sessionRef.current.sendRealtimeInput({ text });
      pushTranscript("user", text);
    },
    [pushTranscript],
  );

  return {
    status,
    error,
    transcript,
    connect,
    disconnect,
    startListening,
    stopListening,
    sendTextCommand,
    clearTranscript,
    isConnected: status === "connected" || status === "listening",
  };
}
