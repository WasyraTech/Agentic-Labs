import { getGeminiModel } from "../config/gemini";
import { getGeminiClient } from "../gemini/client";
import type { z } from "zod";

export async function invokeStructuredAgent<T>(options: {
  agentName: string;
  systemInstruction: string;
  userPrompt: string;
  schema: z.ZodType<T>;
}): Promise<{ output: T; durationMs: number; model: string }> {
  const started = Date.now();
  const model = getGeminiModel();
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model,
    contents: options.userPrompt,
    config: {
      systemInstruction: options.systemInstruction,
      responseMimeType: "application/json",
      responseJsonSchema: options.schema.toJSONSchema(),
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error(`${options.agentName} no devolvió contenido`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`${options.agentName} devolvió JSON inválido`);
  }

  const output = options.schema.parse(parsed);

  return {
    output,
    model,
    durationMs: Date.now() - started,
  };
}
