import { Modality } from "@google/genai";
import { VOICE_COMMANDER_INSTRUCTIONS } from "../agents/voice-commander";

/**
 * Gemini Developer API no admite languageCodes en transcripción Live
 * (solo Vertex AI). El español se fuerza vía systemInstruction + speechConfig.languageCode.
 */
export const VOICE_LANGUAGE_HINT = "es";

/** Config Live para pasar en `ai.live.connect` (modo directo / API key). */
export function getVoiceLiveConnectConfig() {
  return {
    responseModalities: [Modality.AUDIO],
    inputAudioTranscription: {},
    outputAudioTranscription: {},
    systemInstruction: {
      parts: [{ text: VOICE_COMMANDER_INSTRUCTIONS }],
    },
    speechConfig: {
      languageCode: VOICE_LANGUAGE_HINT,
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: "Kore" },
      },
    },
  };
}
