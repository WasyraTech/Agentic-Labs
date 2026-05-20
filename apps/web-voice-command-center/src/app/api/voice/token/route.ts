import { createVoiceEphemeralToken } from "@agentic-labs/voice-core";
import { NextResponse } from "next/server";

export const maxDuration = 30;

export async function POST() {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY no está configurada. Crea apps/web-voice-command-center/.env.local",
      },
      { status: 500 },
    );
  }

  try {
    const result = await createVoiceEphemeralToken();
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al crear token de voz";
    console.error("[api/voice/token]", message, error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
