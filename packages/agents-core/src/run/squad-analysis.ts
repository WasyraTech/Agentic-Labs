import { ARCHITECTURE_AGENT_INSTRUCTIONS, ARCHITECTURE_AGENT_NAME } from "../agents/architecture";
import { ANALYTICS_AGENT_INSTRUCTIONS, ANALYTICS_AGENT_NAME } from "../agents/analytics";
import { PRODUCT_AGENT_INSTRUCTIONS, PRODUCT_AGENT_NAME } from "../agents/product";
import { QA_AGENT_INSTRUCTIONS, QA_AGENT_NAME } from "../agents/qa";
import { RISK_AGENT_INSTRUCTIONS, RISK_AGENT_NAME } from "../agents/risk";
import { getGeminiModel } from "../config/gemini";
import {
  AnalyticsOutputSchema,
  type AnalyticsOutput,
} from "../schemas/analytics";
import {
  ArchitectureOutputSchema,
  type ArchitectureOutput,
} from "../schemas/architecture";
import { ProductOutputSchema, type ProductOutput } from "../schemas/product";
import { QaOutputSchema, type QaOutput } from "../schemas/qa";
import { RiskOutputSchema, type RiskOutput } from "../schemas/risk";
import { invokeStructuredAgent } from "./invoke-agent";

export type SquadAnalysisInput = {
  featureDescription: string;
  platform?: string;
  domain?: string;
};

export type SquadAgentId =
  | "product"
  | "qa"
  | "architecture"
  | "risk"
  | "analytics";

export type SquadStepResult = {
  agent: SquadAgentId;
  status: "completed";
  durationMs: number;
};

export type SquadAnalysisResult = {
  status: "completed";
  model: string;
  totalDurationMs: number;
  steps: SquadStepResult[];
  product: ProductOutput;
  qa: QaOutput;
  architecture: ArchitectureOutput;
  risk: RiskOutput;
  analytics: AnalyticsOutput;
};

function buildFeatureContext(input: SquadAnalysisInput): string {
  return [
    `Feature: ${input.featureDescription}`,
    input.platform ? `Plataforma: ${input.platform}` : "",
    input.domain ? `Dominio: ${input.domain}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatProductContext(product: ProductOutput): string {
  return JSON.stringify(product, null, 2);
}

export async function runSquadAnalysis(
  input: SquadAnalysisInput,
): Promise<SquadAnalysisResult> {
  const started = Date.now();
  const steps: SquadStepResult[] = [];
  const featureContext = buildFeatureContext(input);

  const productRun = await invokeStructuredAgent({
    agentName: PRODUCT_AGENT_NAME,
    systemInstruction: PRODUCT_AGENT_INSTRUCTIONS,
    userPrompt: [
      "Analiza la siguiente idea de feature y genera el paquete de producto.",
      "",
      featureContext,
    ].join("\n"),
    schema: ProductOutputSchema,
  });
  steps.push({ agent: "product", status: "completed", durationMs: productRun.durationMs });

  const productContext = formatProductContext(productRun.output);

  const qaRun = await invokeStructuredAgent({
    agentName: QA_AGENT_NAME,
    systemInstruction: QA_AGENT_INSTRUCTIONS,
    userPrompt: [
      "Genera el plan de pruebas para esta feature.",
      "",
      featureContext,
      "",
      "Paquete de producto (JSON):",
      productContext,
    ].join("\n"),
    schema: QaOutputSchema,
  });
  steps.push({ agent: "qa", status: "completed", durationMs: qaRun.durationMs });

  const architectureRun = await invokeStructuredAgent({
    agentName: ARCHITECTURE_AGENT_NAME,
    systemInstruction: ARCHITECTURE_AGENT_INSTRUCTIONS,
    userPrompt: [
      "Propón el diseño técnico para implementar esta feature.",
      "",
      featureContext,
      "",
      "Paquete de producto (JSON):",
      productContext,
    ].join("\n"),
    schema: ArchitectureOutputSchema,
  });
  steps.push({
    agent: "architecture",
    status: "completed",
    durationMs: architectureRun.durationMs,
  });

  const riskRun = await invokeStructuredAgent({
    agentName: RISK_AGENT_NAME,
    systemInstruction: RISK_AGENT_INSTRUCTIONS,
    userPrompt: [
      "Identifica riesgos y compliance para esta feature.",
      "",
      featureContext,
      "",
      "Paquete de producto (JSON):",
      productContext,
      "",
      "Diseño técnico (JSON):",
      JSON.stringify(architectureRun.output, null, 2),
    ].join("\n"),
    schema: RiskOutputSchema,
  });
  steps.push({ agent: "risk", status: "completed", durationMs: riskRun.durationMs });

  const analyticsRun = await invokeStructuredAgent({
    agentName: ANALYTICS_AGENT_NAME,
    systemInstruction: ANALYTICS_AGENT_INSTRUCTIONS,
    userPrompt: [
      "Define métricas y eventos de analítica para esta feature.",
      "",
      featureContext,
      "",
      "Paquete de producto (JSON):",
      productContext,
    ].join("\n"),
    schema: AnalyticsOutputSchema,
  });
  steps.push({
    agent: "analytics",
    status: "completed",
    durationMs: analyticsRun.durationMs,
  });

  return {
    status: "completed",
    model: getGeminiModel(),
    totalDurationMs: Date.now() - started,
    steps,
    product: productRun.output,
    qa: qaRun.output,
    architecture: architectureRun.output,
    risk: riskRun.output,
    analytics: analyticsRun.output,
  };
}
