"use client";

import type { SquadResult } from "@/types/squad";
import {
  copyToClipboard,
  downloadTextFile,
  formatSquadAsMarkdown,
  slugifyFeature,
} from "@/lib/export-markdown";
import { Button } from "@vetaui/atoms";
import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";

type ExportToolbarProps = {
  result: SquadResult;
  featureDescription: string;
  platform: string;
  domain: string;
  onCopied?: () => void;
  onDownloaded?: () => void;
};

export function ExportToolbar({
  result,
  featureDescription,
  platform,
  domain,
  onCopied,
  onDownloaded,
}: ExportToolbarProps) {
  const [copied, setCopied] = useState(false);

  const markdown = formatSquadAsMarkdown(result, {
    feature: featureDescription,
    platform: platform || undefined,
    domain: domain || undefined,
  });

  async function handleCopy() {
    const ok = await copyToClipboard(markdown);
    if (ok) {
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleDownload() {
    const slug = slugifyFeature(featureDescription);
    downloadTextFile(markdown, `delivery-squad-${slug}.md`);
    onDownloaded?.();
  }

  return (
    <div className="grid w-full grid-cols-1 gap-2 xs:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap">
      <Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={
          copied ? (
            <Check className="size-4 text-[var(--corp-accent)]" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )
        }
        onClick={handleCopy}
        className="min-h-[44px] w-full xs:w-auto"
        aria-label={copied ? "Copiado al portapapeles" : "Copiar paquete como Markdown"}
      >
        {copied ? "Copiado" : "Copiar MD"}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={<Download className="size-4" aria-hidden />}
        onClick={handleDownload}
        className="min-h-[44px] w-full xs:w-auto"
      >
        Descargar .md
      </Button>
    </div>
  );
}
