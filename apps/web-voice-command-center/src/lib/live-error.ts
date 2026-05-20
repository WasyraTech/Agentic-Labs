export function formatLiveConnectionError(event: unknown): string {
  if (event instanceof Error) return event.message;

  if (typeof event === "object" && event !== null) {
    const e = event as ErrorEvent & {
      error?: { message?: string; code?: number; status?: string };
    };

    if (e.error && typeof e.error === "object") {
      const inner = e.error as { message?: string; code?: number; status?: string };
      if (inner.message) return inner.message;
      if (inner.status) {
        const code = inner.code ? ` (${inner.code})` : "";
        return `${inner.status}${code} — revisa GEMINI_LIVE_MODEL en .env.local`;
      }
      try {
        return JSON.stringify(inner);
      } catch {
        /* fall through */
      }
    }

    if (e.message) return e.message;
  }

  if (typeof event === "string") return event;

  try {
    return JSON.stringify(event);
  } catch {
    return "Error en la conexión Live API";
  }
}
