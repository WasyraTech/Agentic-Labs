import { getVoiceLiveConnectConfig } from "../config/live-connect";
import { getLiveModel } from "../config/live";
import { getGeminiClient } from "../gemini/client";

export type VoiceSessionMode = "ephemeral" | "direct";

export type VoiceLiveConnectConfig = ReturnType<typeof getVoiceLiveConnectConfig>;

export type VoiceEphemeralTokenResult = {
  mode: VoiceSessionMode;
  token: string;
  model: string;
  expiresInSeconds: number;
  /** Requerido en cliente cuando mode === "direct" */
  connectConfig?: VoiceLiveConnectConfig;
};
function formatApiError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const e = error as { error?: { message?: string; code?: number; status?: string } };
    if (e.error?.message) return e.error.message;
    if (e.error?.status) {
      return `${e.error.status}${e.error.code ? ` (${e.error.code})` : ""}`;
    }
    try {
      return JSON.stringify(error);
    } catch {
      return "Error desconocido de Gemini API";
    }
  }
  return String(error);
}

function shouldUseDirectApiKey(): boolean {
  return process.env.VOICE_DEV_DIRECT_API_KEY === "true";
}

function createDirectCredentials(model: string): VoiceEphemeralTokenResult {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada");
  }
  return {
    mode: "direct",
    token: apiKey,
    model,
    expiresInSeconds: 30 * 60,
    connectConfig: getVoiceLiveConnectConfig(),
  };
}
async function createEphemeralCredentials(
  model: string,
): Promise<VoiceEphemeralTokenResult> {
  const ai = getGeminiClient();
  const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const uses = Number(process.env.VOICE_TOKEN_USES ?? "10");

  const authToken = await ai.authTokens.create({
    config: {
      uses: Number.isFinite(uses) && uses > 0 ? uses : 10,
      expireTime,
      newSessionExpireTime: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      liveConnectConstraints: {
        model,
        config: getVoiceLiveConnectConfig(),
      },
    },
  });

  const token = authToken.name?.trim();
  if (!token) {
    throw new Error("La API devolvió un token vacío (authTokens.create)");
  }

  return {
    mode: "ephemeral",
    token,
    model,
    expiresInSeconds: 30 * 60,
  };
}

export async function createVoiceEphemeralToken(): Promise<VoiceEphemeralTokenResult> {
  const model = getLiveModel();

  if (shouldUseDirectApiKey()) {
    return createDirectCredentials(model);
  }

  try {
    return await createEphemeralCredentials(model);
  } catch (error) {
    const detail = formatApiError(error);
    const isDev = process.env.NODE_ENV !== "production";

    if (isDev) {
      try {
        return createDirectCredentials(model);
      } catch {
        /* fall through */
      }
    }

    throw new Error(
      `No se pudo abrir sesión Live (modelo: ${model}). ${detail}. ` +
        "En local, añade VOICE_DEV_DIRECT_API_KEY=true en .env.local.",
    );
  }
}
