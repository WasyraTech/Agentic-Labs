/**
 * Lab 02 — Gemini 3.1 Flash **Live** (audio en tiempo real).
 * Flash-Lite (`gemini-3.1-flash-lite`) es solo texto y lo usa el Lab 01.
 * @see https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-live-preview
 */
export const LIVE_MODEL_DEFAULT = "gemini-3.1-flash-live-preview";

export const LIVE_MODEL_FALLBACKS = [
  LIVE_MODEL_DEFAULT,
  "gemini-2.5-flash-native-audio-preview-12-2025",
] as const;
/** @deprecated use LIVE_MODEL_DEFAULT */
export const DEFAULT_LIVE_MODEL = LIVE_MODEL_DEFAULT;

export function getLiveModel(): string {
  return process.env.GEMINI_LIVE_MODEL?.trim() || LIVE_MODEL_DEFAULT;
}