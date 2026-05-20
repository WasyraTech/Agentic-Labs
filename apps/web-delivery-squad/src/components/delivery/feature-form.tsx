"use client";

import { SectionShell } from "@/components/delivery/section-shell";
import { Button, Input, Textarea } from "@vetaui/atoms";
import { FormField } from "@vetaui/molecules";
import { Layers, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { useEffect } from "react";

const MIN_CHARS = 20;
const MAX_CHARS = 2000;

export type FeatureFormProps = {
  featureDescription: string;
  platform: string;
  domain: string;
  loading: boolean;
  onFeatureChange: (value: string) => void;
  onPlatformChange: (value: string) => void;
  onDomainChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onLoadDemo: () => void;
  onRunAnalysis: () => void;
  onClear: () => void;
};

export function FeatureForm({
  featureDescription,
  platform,
  domain,
  loading,
  onFeatureChange,
  onPlatformChange,
  onDomainChange,
  onSubmit,
  onLoadDemo,
  onRunAnalysis,
  onClear,
}: FeatureFormProps) {
  const charCount = featureDescription.length;
  const isValid = featureDescription.trim().length >= MIN_CHARS;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        onRunAnalysis();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onRunAnalysis]);

  return (
    <SectionShell
      id="workspace"
      label="Entrada"
      title="Definición de la feature"
      description={`Mínimo ${MIN_CHARS} caracteres. Atajo: Ctrl+Enter para generar el paquete.`}
      variant="elevated"
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <FormField
          id="feature"
          label="Descripción de la feature"
          description="Qué resuelve, para quién y en qué canal (app, web, backoffice)."
          required
        >
          <Textarea
            id="feature"
            required
            rows={5}
            maxLength={MAX_CHARS}
            value={featureDescription}
            onChange={(e) => onFeatureChange(e.target.value)}
            placeholder="Ej: activación de tarjeta con biometría en la app mobile"
            className="min-h-[132px] resize-y border-[var(--corp-border)] bg-[var(--corp-elevated)] text-base"
          />
          <div className="mt-1.5 flex justify-between text-xs text-[var(--corp-muted)]">
            <span className={!isValid && charCount > 0 ? "text-[var(--corp-warm)]" : ""}>
              {!isValid && charCount > 0
                ? `Faltan ${MIN_CHARS - featureDescription.trim().length} caracteres`
                : "\u00a0"}
            </span>
            <span aria-live="polite">
              {charCount}/{MAX_CHARS}
            </span>
          </div>
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="platform" label="Plataforma">
            <Input
              id="platform"
              value={platform}
              onChange={(e) => onPlatformChange(e.target.value)}
              placeholder="React Native, web…"
              leftAdornment={<Layers className="size-4 opacity-50" aria-hidden />}
              className="min-h-[48px] border-[var(--corp-border)] bg-[var(--corp-elevated)]"
            />
          </FormField>
          <FormField id="domain" label="Dominio de negocio">
            <Input
              id="domain"
              value={domain}
              onChange={(e) => onDomainChange(e.target.value)}
              placeholder="Fintech, retail…"
              className="min-h-[48px] border-[var(--corp-border)] bg-[var(--corp-elevated)]"
            />
          </FormField>
        </div>

        <div className="flex flex-col gap-2 border-t border-[var(--corp-border)] pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <Button
            type="submit"
            loading={loading}
            loadingText="Generando…"
            leftIcon={<Sparkles className="size-4" aria-hidden />}
            className="btn-premium min-h-[48px] w-full font-semibold sm:w-auto sm:min-w-[200px]"
            disabled={!isValid && !loading}
          >
            Generar paquete
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onLoadDemo}
            disabled={loading}
            leftIcon={<Wand2 className="size-4" aria-hidden />}
            className="min-h-[48px] w-full sm:w-auto"
          >
            Demo
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onClear}
            disabled={loading}
            leftIcon={<RotateCcw className="size-4" aria-hidden />}
            className="min-h-[48px] w-full text-[var(--veta-fg-muted)] sm:ml-auto sm:w-auto"
          >
            Reiniciar
          </Button>
        </div>
      </form>
    </SectionShell>
  );
}
