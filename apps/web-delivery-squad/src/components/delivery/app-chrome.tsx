"use client";

import { Badge, Button, Separator } from "@vetaui/atoms";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@vetaui/molecules";
import { Bot, LayoutGrid, Menu, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

function BrandMark({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-3 rounded-lg outline-offset-4">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[var(--corp-accent)] text-[var(--corp-accent-on)] sm:size-10"
        aria-hidden
      >
        <LayoutGrid className="size-4 sm:size-5" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold tracking-tight text-[var(--veta-fg)]">
            AI Delivery Squad
          </span>
          <span className="text-label !text-[10px]">Lab 01 · Agentic Labs</span>
        </span>
      )}
    </Link>
  );
}

function ModelCard() {
  return (
    <div className="corp-card--flat rounded-md p-3.5">
      <p className="text-label mb-1.5">Motor de IA</p>
      <p className="flex items-center gap-2 text-sm font-medium text-[var(--veta-fg)]">
        <Bot className="size-4 shrink-0 text-[var(--corp-accent)]" aria-hidden />
        <span className="truncate">Gemini 3.1 Flash-Lite</span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--veta-fg-muted)]">
        Salida estructurada · JSON Schema
      </p>
    </div>
  );
}

function SidebarContent() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-4 pb-4 pt-5 sm:px-5 sm:pt-6">
        <BrandMark />
      </div>
      <Separator />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
        <p className="text-label mb-2">Este laboratorio</p>
        <p className="text-sm leading-relaxed text-[var(--veta-fg-muted)]">
          Convierte ideas de feature en paquetes de delivery con 5 agentes:
          Product, QA, Architecture, Risk y Analytics.
        </p>
        <p className="mt-4 text-xs text-[var(--veta-fg-subtle)]">
          Otros labs del monorepo tienen su propia app y puerto (ver README).
        </p>
      </div>
      <Separator />
      <div className="shrink-0 space-y-3 p-4">
        <ModelCard />
        <p className="text-center text-[10px] text-[var(--veta-fg-subtle)]">
          © Agentic Labs · Lab 01
        </p>
      </div>
    </div>
  );
}

export function AppChrome({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-canvas flex min-h-dvh w-full max-w-[100vw] overflow-x-hidden">
      <aside
        className="corp-sidebar hidden w-[260px] shrink-0 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col xl:w-[272px]"
        aria-label="Navegación Lab 01"
      >
        <SidebarContent />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top sticky top-0 z-40 border-b border-[var(--corp-border-soft)] bg-[var(--corp-surface)] lg:hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
            <BrandMark compact />
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Badge variant="brand" emphasis="subtle" size="sm" className="max-[120px] truncate">
                Flash-Lite
              </Badge>
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="touch-target shrink-0"
                    aria-label="Abrir menú"
                    aria-expanded={menuOpen}
                  >
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[min(100vw-1rem,300px)] border-[var(--corp-border)] p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Lab 01 — Delivery Squad</SheetTitle>
                  </SheetHeader>
                  <SidebarContent />
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        <div className="enterprise-topbar">
          <div className="min-w-0">
            <p className="text-label">Laboratorio 01</p>
            <p className="font-display text-lg font-semibold text-[#f4f0ea]">AI Delivery Squad</p>
          </div>
          <Badge variant="brand" emphasis="subtle">
            <span className="inline-flex items-center gap-1.5 text-xs">
              <Sparkles className="size-3.5" aria-hidden />
              5 agentes
            </span>
          </Badge>
        </div>

        <main
          id="main-content"
          className="safe-bottom min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 xl:px-10"
          tabIndex={-1}
        >
          <div className="mx-auto w-full min-w-0 max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
