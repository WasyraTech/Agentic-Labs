import type { SquadResult } from "@/types/squad";

export function formatSquadAsMarkdown(
  result: SquadResult,
  meta?: { feature?: string; platform?: string; domain?: string },
): string {
  const lines: string[] = [
    "# Paquete de delivery — AI Delivery Squad",
    "",
    `> Generado por **5 agentes** · modelo \`${result.model}\` · ${(result.totalDurationMs / 1000).toFixed(1)} s`,
    "",
  ];

  if (meta?.feature) {
    lines.push("## Feature analizada", "", meta.feature, "");
    if (meta.platform) lines.push(`- **Plataforma:** ${meta.platform}`);
    if (meta.domain) lines.push(`- **Dominio:** ${meta.domain}`);
    lines.push("");
  }

  lines.push(
    "## Product — Discovery",
    "",
    "### User story",
    "",
    result.product.userStory,
    "",
    "### Criterios de aceptación",
    "",
    ...result.product.acceptanceCriteria.map((c, i) => `${i + 1}. ${c}`),
    "",
    "### Fuera de alcance",
    "",
    ...result.product.outOfScope.map((c) => `- ${c}`),
    "",
    "### Supuestos",
    "",
    ...result.product.assumptions.map((c) => `- ${c}`),
    "",
    "### Preguntas abiertas",
    "",
    ...result.product.openQuestions.map((c) => `- ${c}`),
    "",
    "## QA — Pruebas",
    "",
    "### Escenarios",
    "",
    ...result.qa.testScenarios.map((c, i) => `${i + 1}. ${c}`),
    "",
    "### Flujos críticos",
    "",
    ...result.qa.criticalPaths.map((c) => `- ${c}`),
    "",
    "### Regresión",
    "",
    ...result.qa.regressionScope.map((c) => `- ${c}`),
    "",
    "### Datos de prueba",
    "",
    ...result.qa.testDataNotes.map((c) => `- ${c}`),
    "",
    "## Architecture — Diseño",
    "",
    result.architecture.systemOverview,
    "",
    "### Componentes",
    "",
    ...result.architecture.proposedComponents.map((c) => `- ${c}`),
    "",
    "### Integraciones",
    "",
    ...result.architecture.integrationPoints.map((c) => `- ${c}`),
    "",
    "### NFRs",
    "",
    ...result.architecture.nonFunctionalRequirements.map((c) => `- ${c}`),
    "",
    "## Risk — Compliance",
    "",
    "### Riesgos",
    "",
    ...result.risk.identifiedRisks.map(
      (r) => `- **${r.risk}** (${r.impact}): ${r.mitigation}`,
    ),
    "",
    "### Compliance",
    "",
    ...result.risk.complianceChecklist.map((c) => `- ${c}`),
    "",
    "### Dependencias",
    "",
    ...result.risk.dependencies.map((c) => `- ${c}`),
    "",
    "## Analytics — Métricas",
    "",
    "### Eventos",
    "",
    ...result.analytics.trackingEvents.map(
      (e) =>
        `- \`${e.eventName}\` — ${e.when} · props: ${e.properties.join(", ")}`,
    ),
    "",
    "### KPIs",
    "",
    ...result.analytics.kpis.map((c) => `- ${c}`),
    "",
    "### Métricas de éxito",
    "",
    ...result.analytics.successMetrics.map((c) => `- ${c}`),
    "",
    "### Dashboards",
    "",
    ...result.analytics.dashboardNotes.map((c) => `- ${c}`),
    "",
    "---",
    "",
    "*Agentic Labs · Lab 01*",
  );

  return lines.join("\n");
}

export function slugifyFeature(text: string): string {
  return (
    text
      .slice(0, 40)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "feature"
  );
}

export function downloadTextFile(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
