"use client";

import { Mic, Radio } from "lucide-react";

export function FridayOrb({
  active,
  idle,
}: {
  active: boolean;
  idle?: boolean;
}) {
  return (
    <div className="friday-orb py-6" data-active={active ? "true" : undefined}>
      <span className="friday-orb__ring friday-orb__ring--1" aria-hidden />
      <span className="friday-orb__ring friday-orb__ring--2" aria-hidden />
      <span
        className={`friday-orb__core ${idle ? "friday-orb__core--idle" : ""}`}
        aria-hidden
      >
        {active ? (
          <Radio className="size-10" strokeWidth={2} />
        ) : (
          <Mic className="size-10" strokeWidth={1.75} />
        )}
      </span>
    </div>
  );
}
