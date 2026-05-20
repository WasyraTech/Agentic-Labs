import { runSquadAnalysis } from "@agentic-labs/agents-core";
import { NextResponse } from "next/server";

export const maxDuration = 300;

type AnalyzeBody = {
  featureDescription?: string;
  platform?: string;
  domain?: string;
};

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY no está configurada. Crea apps/web-delivery-squad/.env.local",
      },
      { status: 500 },
    );
  }

  let body: AnalyzeBody;
  try {
    body = (await request.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const featureDescription = body.featureDescription?.trim();
  if (!featureDescription) {
    return NextResponse.json(
      { error: "featureDescription es requerido" },
      { status: 400 },
    );
  }

  try {
    const result = await runSquadAnalysis({
      featureDescription,
      platform: body.platform?.trim() || undefined,
      domain: body.domain?.trim() || undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al ejecutar el agente";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
