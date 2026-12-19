import type { ReactNode } from "react";

/** Shared header band for inner pages: icon, eyebrow, title and intro. */
export function PageHeader({
  icon,
  eyebrow,
  title,
  description,
  children,
}: {
  icon?: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
      <div className="absolute inset-0 bg-hero-glow" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex animate-fade-up flex-col gap-5 sm:flex-row sm:items-start">
          {icon ? (
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/40 [&_svg]:size-7">
              {icon}
            </div>
          ) : null}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
