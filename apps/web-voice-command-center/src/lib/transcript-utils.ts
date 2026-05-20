import type { TranscriptEntry } from "@/lib/use-voice-session";

const MERGE_WINDOW_MS = 8000;

/** Une fragmentos de transcripción Live (palabra a palabra o frase acumulada). */
export function mergeStreamingText(previous: string, incoming: string): string {
  const prev = previous.trim();
  const inc = incoming.trim();
  if (!prev) return inc;
  if (!inc) return prev;
  if (inc === prev) return prev;
  if (inc.startsWith(prev)) return inc;
  if (prev.startsWith(inc)) return prev;

  const prevLower = prev.toLowerCase();
  const incLower = inc.toLowerCase();

  if (prevLower.endsWith(incLower)) return prev;
  if (incLower.includes(prevLower) && inc.length > prev.length) return inc;

  const prevWords = prev.split(/\s+/);
  const incWords = inc.split(/\s+/);

  if (incWords.length === 1 && !prevWords.some((w) => w.toLowerCase() === incLower)) {
    return `${prev} ${inc}`;
  }

  if (incWords.length <= 3 && !prevLower.includes(incLower)) {
    return `${prev} ${inc}`;
  }

  return inc;
}

export function mergeTranscriptEntry(
  prev: TranscriptEntry[],
  role: TranscriptEntry["role"],
  text: string,
): TranscriptEntry[] {
  const trimmed = text.trim();
  if (!trimmed) return prev;

  const now = Date.now();
  const last = prev[prev.length - 1];

  if (last && last.role === role && !last.final) {
    return [
      ...prev.slice(0, -1),
      {
        ...last,
        text: mergeStreamingText(last.text, trimmed),
        at: now,
        final: false,
      },
    ];
  }

  const updated = [...prev];
  if (last?.role === role && !last.final) {
    updated[updated.length - 1] = { ...last, final: true };
  }

  return [
    ...updated,
    {
      id: `${now}-${role}`,
      role,
      text: trimmed,
      at: now,
      final: false,
    },
  ];
}

export function countSpeechTurns(entries: TranscriptEntry[]): number {
  const speech = entries.filter((e) => e.role !== "system");
  const finalized = speech.filter((e) => e.final).length;
  const hasLive = speech.some((e) => !e.final);
  return finalized + (hasLive ? 1 : 0);
}

export function formatTranscriptTime(ts: number): string {
  return new Intl.DateTimeFormat("es", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(ts);
}
