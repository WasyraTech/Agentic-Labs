"use client";

import { AgentPipeline } from "@/components/delivery/agent-pipeline";
import { AppChrome } from "@/components/delivery/app-chrome";
import { FeatureForm } from "@/components/delivery/feature-form";
import { PageHeader } from "@/components/delivery/page-header";
import { ResultsPanel } from "@/components/delivery/results-panel";
import { WorkspaceColumn } from "@/components/delivery/workspace-column";
import type { SquadAgentId, SquadResult } from "@/types/squad";
import { Alert, AlertDescription, AlertTitle } from "@vetaui/atoms";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const DEMO = {
  featureDescription:
    "Quiero implementar activación de tarjeta con biometría en la app mobile.",
  platform: "React Native (iOS + Android)",
  domain: "Fintech / tarjetas",
};

const SESSION_KEY = "agentic-labs-lab01-session-v2";

const SQUAD_ORDER: SquadAgentId[] = [
  "product",
  "qa",
  "architecture",
  "risk",
  "analytics",
];

type SessionData = {
  featureDescription: string;
  platform: string;
  domain: string;
  result: SquadResult | null;
};

function loadSession(): Partial<SessionData> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Partial<SessionData>) : null;
  } catch {
    return null;
  }
}

function saveSession(data: SessionData) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

function isSquadResult(data: unknown): data is SquadResult {
  if (!data || typeof data !== "object") return false;
  const r = data as SquadResult;
  return Boolean(r.product && r.qa && r.architecture && r.risk && r.analytics);
}

export default function HomePage() {
  const [featureDescription, setFeatureDescription] = useState("");
  const [platform, setPlatform] = useState("");
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SquadResult | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [activeAgent, setActiveAgent] = useState<SquadAgentId>("product");
  const [completedAgents, setCompletedAgents] = useState<SquadAgentId[]>([]);

  useEffect(() => {
    const saved = loadSession();
    if (saved) {
      if (saved.featureDescription) setFeatureDescription(saved.featureDescription);
      if (saved.platform) setPlatform(saved.platform);
      if (saved.domain) setDomain(saved.domain);
      if (saved.result && isSquadResult(saved.result)) {
        setResult(saved.result);
        setHasSubmitted(true);
        setCompletedAgents(SQUAD_ORDER);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSession({ featureDescription, platform, domain, result });
  }, [hydrated, featureDescription, platform, domain, result]);

  useEffect(() => {
    if (!loading) return;

    setActiveAgent("product");
    setCompletedAgents([]);

    let index = 0;
    const interval = setInterval(() => {
      const current = SQUAD_ORDER[index];
      if (index < SQUAD_ORDER.length - 1) {
        setCompletedAgents((prev) =>
          prev.includes(current) ? prev : [...prev, current],
        );
        index += 1;
        setActiveAgent(SQUAD_ORDER[index] ?? "analytics");
      }
    }, 12_000);

    return () => clearInterval(interval);
  }, [loading]);

  const runAnalysis = useCallback(async () => {
    const trimmed = featureDescription.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setHasSubmitted(true);
    setCompletedAgents([]);
    setActiveAgent("product");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180_000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          featureDescription: trimmed,
          platform: platform || undefined,
          domain: domain || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Error en el análisis");
      }

      if (!isSquadResult(data)) {
        throw new Error("Respuesta del squad incompleta");
      }

      setResult(data);
      setCompletedAgents(SQUAD_ORDER);
      toast.success("Squad completado", {
        description: `5 agentes · ${(data.totalDurationMs / 1000).toFixed(1)} s`,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError(
          "Tiempo de espera agotado. Los 5 agentes pueden tardar hasta 3 minutos.",
        );
      } else {
        setError(err instanceof Error ? err.message : "Error desconocido");
      }
      toast.error("No se pudo completar el análisis del squad");
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [featureDescription, platform, domain, loading]);

  function loadDemo() {
    setFeatureDescription(DEMO.featureDescription);
    setPlatform(DEMO.platform);
    setDomain(DEMO.domain);
    setError(null);
    setResult(null);
    setHasSubmitted(false);
    setCompletedAgents([]);
    toast.message("Caso demo cargado");
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void runAnalysis();
  }

  function clearSession() {
    setFeatureDescription("");
    setPlatform("");
    setDomain("");
    setResult(null);
    setError(null);
    setHasSubmitted(false);
    setCompletedAgents([]);
    sessionStorage.removeItem(SESSION_KEY);
    toast.message("Workspace reiniciado");
  }

  return (
    <AppChrome>
      <div className="space-y-5 sm:space-y-6 lg:space-y-8">
        <PageHeader />
        <AgentPipeline
          loading={loading}
          completedAgents={completedAgents}
          activeAgent={loading ? activeAgent : null}
        />

        <div className="workspace-split">
          <WorkspaceColumn
            label="Entrada"
            title="Solicitud de análisis"
            description="Complete el formulario para ejecutar los 5 agentes del squad."
          >
            <FeatureForm
              featureDescription={featureDescription}
              platform={platform}
              domain={domain}
              loading={loading}
              onFeatureChange={setFeatureDescription}
              onPlatformChange={setPlatform}
              onDomainChange={setDomain}
              onSubmit={handleSubmit}
              onLoadDemo={loadDemo}
              onRunAnalysis={runAnalysis}
              onClear={clearSession}
            />
            {error && (
              <Alert variant="danger" className="corp-card--flat rounded-md border-red-500/35">
                <AlertTitle>Error de análisis</AlertTitle>
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}
          </WorkspaceColumn>

          <WorkspaceColumn
            label="Salida"
            title="Artefactos generados"
            description="Revise, copie o exporte el paquete completo del squad."
            className="workspace-split__output"
          >
            <ResultsPanel
              result={result}
              loading={loading}
              activeAgent={activeAgent}
              showEmpty={!hasSubmitted && !loading && !error}
              featureDescription={featureDescription}
              platform={platform}
              domain={domain}
              onExportFeedback={(msg) => toast.success(msg)}
            />
          </WorkspaceColumn>
        </div>
      </div>
    </AppChrome>
  );
}
