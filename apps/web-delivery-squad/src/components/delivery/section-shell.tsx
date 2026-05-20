import type { ReactNode } from "react";

type SectionShellProps = {
  id?: string;
  label: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  variant?: "default" | "elevated";
  className?: string;
};

export function SectionShell({
  id,
  label,
  title,
  description,
  action,
  children,
  variant = "default",
  className = "",
}: SectionShellProps) {
  const surface =
    variant === "elevated" ? "corp-card-elevated" : "corp-card";

  return (
    <section
      id={id}
      className={`${surface} corp-card-interactive animate-fade-up p-5 sm:p-6 ${className}`}
      aria-labelledby={id ? `${id}-title` : undefined}
    >
      <header className="section-header">
        <div className="min-w-0 space-y-1">
          <p className="text-label">{label}</p>
          <h2 id={id ? `${id}-title` : undefined}>{title}</h2>
          {description && (
            <p className="max-w-prose text-sm leading-relaxed text-[var(--veta-fg-muted)]">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      {children}
    </section>
  );
}
