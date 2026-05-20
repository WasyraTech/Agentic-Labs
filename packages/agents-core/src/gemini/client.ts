import { GoogleGenAI } from "@google/genai";

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY no está configurada. Añádela en apps/web-delivery-squad/.env.local",
    );
  }

  return new GoogleGenAI({ apiKey });
}
