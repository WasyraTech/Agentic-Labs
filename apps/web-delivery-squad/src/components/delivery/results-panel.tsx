"use client";

import { ExportToolbar } from "@/components/delivery/export-toolbar";
import { LoadingPipeline } from "@/components/delivery/loading-pipeline";
import { copyToClipboard } from "@/lib/export-markdown";
import type { SquadAgentId, SquadResult } from "@/types/squad";
import { Badge, Button } from "@vetaui/atoms";
import {
  BarChart3,
  Bot,
  Check,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  Copy,
  Layers,
  ListChecks,
  Shield,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { useState } from "react";

export type { SquadResult } from "@/types/squad";

export type ResultsPanelProps = {
  result: SquadResult | null;
  loading?: boolean;
  activeAgent?: SquadAgentId;
  showEmpty: boolean;
  featureDescription?: string;
  platform?: string;
  domain?: string;
  onExportFeedback?: (message: string) => void;
};

const TABS: { id: SquadAgentId; label: string; icon: React.ReactNode }[] = [
  { id: "product", label: "Product", icon: <Bot className="size-3.5" /> },
  { id: "qa", label: "QA", icon: <ClipboardCheck className="size-3.5" /> },
  { id: "architecture", label: "Architecture", icon: <Layers className="size-3.5" /> },
  { id: "risk", label: "Risk", icon: <Shield className="size-3.5" /> },
  { id: "analytics", label: "Analytics", icon: <BarChart3 className="size-3.5" /> },
];

function EmptyWorkspace() {
  return (
    <section
      className="corp-card flex min-h-[320px] flex-col items-center justify-center border-dashed p-8 text-center sm:min-h-[400px]"
      aria-label="Sin resultados"
    >
      <span
        className="mb-4 flex size-14 items-center justify-center rounded-xl bg-[var(--corp-accent-subtle)] text-[var(--corp-accent)]"
        aria-hidden
      >
        <Sparkles className="size-7" />
      </span>
      <h3 className="font-display text-lg font-semibold sm:text-xl">
        Paquete de delivery
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--veta-fg-muted)]">
        Los 5 agentes generarán discovery, pruebas, diseño, compliance y métricas
        listos para exportar.
      </p>
      <p className="text-label mt-6">Ctrl+Enter para generar</p>
    </section>
  );
}

function MetricPill({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="corp-card rounded-lg px-4 py-3">
      <div className="flex items-center gap-2 text-[var(--veta-fg-muted)]">
        <span className="text-[var(--corp-accent)]" aria-hidden>
          {icon}
        </span>
        <span className="text-label">{label}</span>
      </div>
      <p className="mt-1.5 font-display text-base font-semibold tracking-tight sm:text-lg">
        {value}
      </p>
    </div>
  );
}

function ResultBlock({
  title,
  icon,
  children,
  copyText,
  span = "full",
  featured,
  onCopied,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  copyText?: string;
  span?: "full" | "half";
  featured?: boolean;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!copyText) return;
    const ok = await copyToClipboard(copyText);
    if (ok) {
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <article
      className={`corp-card--flat rounded-md p-4 sm:p-5 ${
        featured ? "border-[color-mix(in_oklch,var(--corp-accent-muted)_40%,var(--corp-border))]" : ""
      } ${span === "half" ? "md:col-span-6 lg:col-span-6" : "md:col-span-12"}`}
    >
      <header className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex size-9 items-center justify-center rounded-lg bg-[var(--corp-accent-subtle)] text-[var(--corp-accent)]"
            aria-hidden
          >
            {icon}
          </span>
          <h3 className="font-display text-base font-bold sm:text-lg">{title}</h3>
        </div>
        {copyText && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="touch-target shrink-0"
            onClick={handleCopy}
            aria-label={`Copiar ${title}`}
          >
            {copied ? (
              <Check className="size-4 text-[var(--corp-accent)]" />
            ) : (
              <Copy className="size-4" />
            )}
          </Button>
        )}
      </header>
      <div className="text-sm leading-relaxed sm:text-[0.9375rem]">{children}</div>
    </article>
  );
}

function BulletList({ items, accent }: { items: string[]; accent?: boolean }) {
  return (
    <ul className="space-y-2.5 text-[var(--veta-fg-muted)]" role="list">
      {items.map((item, i) => (
        <li key={`${i}-${item.slice(0, 20)}`} className="flex gap-2.5">
          <span
            className={`mt-2 size-1.5 shrink-0 rounded-full ${accent ? "bg-[var(--corp-warm)]" : "bg-[var(--corp-accent-muted)]"}`}
            aria-hidden
          />
          <span className="min-w-0 flex-1">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3" role="list">
      {items.map((item, index) => (
        <li key={`${index}-${item.slice(0, 24)}`} className="flex gap-3">
          <span
            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--corp-accent-subtle)] font-mono text-xs font-medium text-[var(--corp-accent)]"
            aria-hidden
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ProductTab({
  result,
  onExportFeedback,
}: {
  result: SquadResult;
  onExportFeedback?: (message: string) => void;
}) {
  const { product: output } = result;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
      <ResultBlock
        title="User story"
        icon={<ListChecks className="size-4" />}
        featured
        copyText={output.userStory}
        onCopied={() => onExportFeedback?.("User story copiada")}
      >
        <p className="text-[var(--veta-fg)]">{output.userStory}</p>
      </ResultBlock>
      <ResultBlock
        title="Criterios de aceptación"
        icon={<ListChecks className="size-4" />}
        copyText={output.acceptanceCriteria.map((c, i) => `${i + 1}. ${c}`).join("\n")}
      >
        <NumberedList items={output.acceptanceCriteria} />
      </ResultBlock>
      <ResultBlock
        title="Fuera de alcance"
        icon={<ShieldAlert className="size-4" />}
        span="half"
        copyText={output.outOfScope.map((c) => `- ${c}`).join("\n")}
      >
        <BulletList items={output.outOfScope} />
      </ResultBlock>
      <ResultBlock
        title="Supuestos"
        icon={<Sparkles className="size-4" />}
        span="half"
        copyText={output.assumptions.map((c) => `- ${c}`).join("\n")}
      >
        <BulletList items={output.assumptions} />
      </ResultBlock>
      <ResultBlock
        title="Preguntas abiertas"
        icon={<CircleHelp className="size-4" />}
        copyText={output.openQuestions.map((c) => `- ${c}`).join("\n")}
      >
        <BulletList items={output.openQuestions} accent />
      </ResultBlock>
    </div>
  );
}

function QaTab({ result }: { result: SquadResult }) {
  const { qa: output } = result;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
      <ResultBlock title="Escenarios de prueba" icon={<ClipboardCheck className="size-4" />} featured>
        <NumberedList items={output.testScenarios} />
      </ResultBlock>
      <ResultBlock title="Flujos críticos" icon={<ListChecks className="size-4" />} span="half">
        <BulletList items={output.criticalPaths} />
      </ResultBlock>
      <ResultBlock title="Alcance de regresión" icon={<ShieldAlert className="size-4" />} span="half">
        <BulletList items={output.regressionScope} />
      </ResultBlock>
      <ResultBlock title="Datos de prueba" icon={<CircleHelp className="size-4" />}>
        <BulletList items={output.testDataNotes} />
      </ResultBlock>
    </div>
  );
}

function ArchitectureTab({ result }: { result: SquadResult }) {
  const { architecture: output } = result;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
      <ResultBlock title="Visión del sistema" icon={<Layers className="size-4" />} featured>
        <p className="text-[var(--veta-fg)]">{output.systemOverview}</p>
      </ResultBlock>
      <ResultBlock title="Componentes" icon={<Layers className="size-4" />} span="half">
        <BulletList items={output.proposedComponents} />
      </ResultBlock>
      <ResultBlock title="Integraciones" icon={<Zap className="size-4" />} span="half">
        <BulletList items={output.integrationPoints} />
      </ResultBlock>
      <ResultBlock title="NFRs" icon={<Shield className="size-4" />}>
        <BulletList items={output.nonFunctionalRequirements} />
      </ResultBlock>
    </div>
  );
}

function RiskTab({ result }: { result: SquadResult }) {
  const { risk: output } = result;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
      <ResultBlock title="Riesgos identificados" icon={<Shield className="size-4" />} featured>
        <ul className="space-y-4" role="list">
          {output.identifiedRisks.map((item) => (
            <li key={item.risk} className="rounded-md border border-[var(--corp-border-soft)] p-3">
              <p className="font-medium text-[var(--veta-fg)]">{item.risk}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-[var(--corp-muted)]">
                Impacto: {item.impact}
              </p>
              <p className="mt-2 text-sm text-[var(--veta-fg-muted)]">{item.mitigation}</p>
            </li>
          ))}
        </ul>
      </ResultBlock>
      <ResultBlock title="Compliance" icon={<ShieldAlert className="size-4" />} span="half">
        <BulletList items={output.complianceChecklist} />
      </ResultBlock>
      <ResultBlock title="Dependencias" icon={<CircleHelp className="size-4" />} span="half">
        <BulletList items={output.dependencies} />
      </ResultBlock>
    </div>
  );
}

function AnalyticsTab({ result }: { result: SquadResult }) {
  const { analytics: output } = result;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
      <ResultBlock title="Eventos de tracking" icon={<BarChart3 className="size-4" />} featured>
        <ul className="space-y-3" role="list">
          {output.trackingEvents.map((event) => (
            <li
              key={event.eventName}
              className="rounded-md border border-[var(--corp-border-soft)] p-3"
            >
              <code className="text-sm text-[var(--corp-accent)]">{event.eventName}</code>
              <p className="mt-1 text-sm text-[var(--veta-fg-muted)]">{event.when}</p>
              <p className="mt-1 text-xs text-[var(--corp-muted)]">
                {event.properties.join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </ResultBlock>
      <ResultBlock title="KPIs" icon={<BarChart3 className="size-4" />} span="half">
        <BulletList items={output.kpis} />
      </ResultBlock>
      <ResultBlock title="Métricas de éxito" icon={<Sparkles className="size-4" />} span="half">
        <BulletList items={output.successMetrics} />
      </ResultBlock>
      <ResultBlock title="Dashboards" icon={<ClipboardList className="size-4" />}>
        <BulletList items={output.dashboardNotes} />
      </ResultBlock>
    </div>
  );
}

export function ResultsPanel({
  result,
  loading,
  activeAgent = "product",
  showEmpty,
  featureDescription = "",
  platform = "",
  domain = "",
  onExportFeedback,
}: ResultsPanelProps) {
  const [tab, setTab] = useState<SquadAgentId>("product");

  if (loading) return <LoadingPipeline activeAgent={activeAgent} />;
  if (showEmpty && !result) return <EmptyWorkspace />;
  if (!result) return null;

  return (
    <section
      className="corp-card-elevated animate-fade-up min-w-0 space-y-4 p-4 sm:space-y-5 sm:p-5 md:p-6"
      aria-live="polite"
      aria-label="Resultados del squad"
    >
      <header className="flex flex-col gap-3 border-b border-[var(--corp-border-soft)] pb-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 md:hidden">
          <p className="text-label">Salida</p>
          <h2 className="font-display text-lg font-semibold text-[#f4f0ea]">
            Paquete de delivery
          </h2>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <Badge variant="brand" emphasis="subtle" size="sm">
            5 agentes completados
          </Badge>
          <ExportToolbar
            result={result}
            featureDescription={featureDescription}
            platform={platform}
            domain={domain}
            onCopied={() => onExportFeedback?.("Paquete copiado al portapapeles")}
            onDownloaded={() => onExportFeedback?.("Markdown descargado")}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        <MetricPill label="Agentes" value="5 / 5" icon={<Bot className="size-4" />} />
        <MetricPill
          label="Modelo"
          value={result.model.replace("gemini-", "")}
          icon={<Zap className="size-4" />}
        />
        <MetricPill
          label="Latencia total"
          value={`${(result.totalDurationMs / 1000).toFixed(1)}s`}
          icon={<ClipboardList className="size-4" />}
        />
      </div>

      <div
        className="flex gap-1 overflow-x-auto rounded-lg border border-[var(--corp-border-soft)] bg-[var(--corp-bg)] p-1"
        role="tablist"
        aria-label="Secciones del squad"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
              tab === t.id
                ? "bg-[var(--corp-accent-subtle)] text-[var(--corp-accent)]"
                : "text-[var(--corp-muted)] hover:text-[var(--veta-fg)]"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === "product" && (
          <ProductTab result={result} onExportFeedback={onExportFeedback} />
        )}
        {tab === "qa" && <QaTab result={result} />}
        {tab === "architecture" && <ArchitectureTab result={result} />}
        {tab === "risk" && <RiskTab result={result} />}
        {tab === "analytics" && <AnalyticsTab result={result} />}
      </div>
    </section>
  );
}
