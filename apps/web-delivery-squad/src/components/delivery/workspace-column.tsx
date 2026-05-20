import type { ReactNode } from "react";

type WorkspaceColumnProps = {
  label: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function WorkspaceColumn({
  label,
  title,
  description,
  children,
  className = "",
}: WorkspaceColumnProps) {
  return (
    <div className={`min-w-0 space-y-4 ${className}`}>
      <div className="hidden border-b border-[var(--corp-border-soft)] pb-3 md:block">
        <p className="text-label">{label}</p>
        <h2 className="font-display text-base font-semibold text-[#f4f0ea] sm:text-lg">
          {title}
        </h2>
        {description && (
          <p className="mt-1 max-w-prose text-sm text-[var(--veta-fg-muted)]">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}
