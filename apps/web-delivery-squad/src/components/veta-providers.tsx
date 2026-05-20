"use client";

import { Toaster, TooltipProvider } from "@vetaui/molecules";

export function VetaProviders({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      {children}
      <Toaster position="bottom-right" richColors closeButton />
    </TooltipProvider>
  );
}
