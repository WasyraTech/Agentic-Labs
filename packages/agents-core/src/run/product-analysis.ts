import {
  PRODUCT_AGENT_INSTRUCTIONS,
  PRODUCT_AGENT_NAME,
} from "../agents/product";
import { getGeminiModel } from "../config/gemini";
import {
  ProductOutputSchema,
  type ProductOutput,
} from "../schemas/product";
import { invokeStructuredAgent } from "./invoke-agent";

export type ProductAnalysisInput = {
  featureDescription: string;
  platform?: string;
  domain?: string;
};

export type ProductAnalysisResult = {
  agent: "product";
  status: "completed";
  model: string;
  output: ProductOutput;
  durationMs: number;
};

function buildUserPrompt(input: ProductAnalysisInput): string {
  return [
    "Analiza la siguiente idea de feature y genera el paquete de producto.",
    "",
    `Feature: ${input.featureDescription}`,
    input.platform ? `Plataforma: ${input.platform}` : "",
    input.domain ? `Dominio: ${input.domain}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function runProductAnalysis(
  input: ProductAnalysisInput,
): Promise<ProductAnalysisResult> {
  const { output, model, durationMs } = await invokeStructuredAgent({
    agentName: PRODUCT_AGENT_NAME,
    systemInstruction: PRODUCT_AGENT_INSTRUCTIONS,
    userPrompt: buildUserPrompt(input),
    schema: ProductOutputSchema,
  });

  return {
    agent: "product",
    status: "completed",
    model,
    output,
    durationMs,
  };
}
