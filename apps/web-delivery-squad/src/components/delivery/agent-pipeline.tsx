"use client";

import type { SquadAgentId } from "@/types/squad";
import {
  Bot,
  ClipboardCheck,
  Layers,
  Shield,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

type AgentStatus = "idle" | "running" | "done";

type SquadAgent = {
  id: SquadAgentId;
  name: string;
  role: string;
  icon: LucideIcon;
};

const SQUAD: SquadAgent[] = [
  { id: "product", name: "Product", role: "Discovery", icon: Bot },
  { id: "qa", name: "QA", role: "Pruebas", icon: ClipboardCheck },
  { id: "architecture", name: "Architecture", role: "Diseño", icon: Layers },
  { id: "risk", name: "Risk", role: "Compliance", icon: Shield },
  { id: "analytics", name: "Analytics", role: "Métricas", icon: Sparkles },
];

function statusForAgent(
  agentId: SquadAgentId,
  loading: boolean,
  completedAgents: SquadAgentId[],
  activeAgent: SquadAgentId | null,
): AgentStatus {
  if (completedAgents.includes(agentId)) return "done";
  if (loading && activeAgent === agentId) return "running";
  return "idle";
}

const STATUS_LABEL: Record<AgentStatus, string> = {
  idle: "En espera",
  running: "Procesando",
  done: "Completado",
};

export function AgentPipeline({
  loading,
  completedAgents = [],
  activeAgent = null,
}: {
  loading: boolean;
  completedAgents?: SquadAgentId[];
  activeAgent?: SquadAgentId | null;
}) {
  const doneCount = completedAgents.length;
  const activeCount = (loading ? 1 : 0) + doneCount;

  return (
    <section
      className="corp-card--flat animate-fade-up animate-fade-up-delay-1 p-4 sm:p-5"
      aria-label="Pipeline de agentes"
    >
      <header className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-label">Orquestación</p>
          <h2 className="font-display text-base font-semibold text-[#f4f0ea] sm:text-lg">
            Estado del squad
          </h2>
        </div>
        <span className="w-fit rounded-md border border-[var(--corp-border-soft)] bg-[var(--corp-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--corp-fg-soft)]">
          {activeCount} de 5 agentes {loading ? "en ejecución" : "completados"}
        </span>
      </header>

      <ul className="space-y-2 md:hidden" role="list">
        {SQUAD.map((agent) => {
          const Icon = agent.icon;
          const status = statusForAgent(
            agent.id,
            loading,
            completedAgents,
            activeAgent,
          );
          const isRunning = status === "running";
          const isDone = status === "done";

          return (
            <li
              key={agent.id}
              className="pipeline-mobile-item"
              data-active={isRunning ? "true" : undefined}
              aria-current={isRunning ? "step" : undefined}
            >
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-md border ${
                  isRunning
                    ? "border-[var(--corp-accent)] bg-[var(--corp-accent)] text-[var(--corp-accent-on)]"
                    : isDone
                      ? "border-[var(--corp-success)] bg-[var(--corp-success-subtle)] text-[var(--corp-success)]"
                      : "border-[var(--corp-border)] bg-[var(--corp-bg)] text-[var(--corp-muted)]"
                }`}
                aria-hidden
              >
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[var(--veta-fg)]">
                  {agent.name}
                </p>
                <p className="truncate text-xs text-[var(--veta-fg-muted)]">{agent.role}</p>
              </div>
              <span
                className={`shrink-0 text-xs font-medium ${
                  isRunning
                    ? "text-[var(--corp-accent)]"
                    : isDone
                      ? "text-[var(--corp-success)]"
                      : "text-[var(--corp-muted)]"
                }`}
              >
                {STATUS_LABEL[status]}
              </span>
            </li>
          );
        })}
      </ul>

      <ol className="pipeline-track hidden md:flex" role="list">
        {SQUAD.map((agent) => {
          const Icon = agent.icon;
          const status = statusForAgent(
            agent.id,
            loading,
            completedAgents,
            activeAgent,
          );
          const isRunning = status === "running";
          const isDone = status === "done";

          return (
            <li
              key={agent.id}
              className="pipeline-step"
              data-done={isDone ? "true" : undefined}
              aria-current={isRunning ? "step" : undefined}
            >
              <div className="relative z-[1] flex flex-col items-center gap-2 px-1 py-2 text-center">
                <span
                  className={`flex size-9 items-center justify-center rounded-full border-2 sm:size-10 ${
                    isRunning
                      ? "border-[var(--corp-accent)] bg-[var(--corp-accent)] text-[var(--corp-accent-on)]"
                      : isDone
                        ? "border-[var(--corp-success)] bg-[var(--corp-success-subtle)] text-[var(--corp-success)]"
                        : "border-[var(--corp-border)] bg-[var(--corp-elevated)] text-[var(--corp-muted)]"
                  }`}
                  aria-hidden
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 max-w-full">
                  <p className="truncate text-xs font-semibold text-[var(--veta-fg)]">
                    {agent.name}
                  </p>
                  <p className="truncate text-[10px] text-[var(--veta-fg-muted)]">
                    {agent.role}
                  </p>
                </div>
                <span
                  className={`text-[10px] font-medium leading-tight ${
                    isRunning
                      ? "text-[var(--corp-accent)]"
                      : isDone
                        ? "text-[var(--corp-success)]"
                        : "text-[var(--corp-muted)]"
                  }`}
                >
                  {STATUS_LABEL[status]}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
