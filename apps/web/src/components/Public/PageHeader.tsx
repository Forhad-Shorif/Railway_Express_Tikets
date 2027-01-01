import React from "react";

type Tone = "primary" | "amber" | "emerald" | "error";

const TONE_CLASSES: Record<Tone, string> = {
  primary: "border-dark-primary/35 bg-dark-primary-container/60 text-dark-primary",
  amber: "border-amber/35 bg-amber-container/70 text-on-amber-container",
  emerald: "border-emerald/40 bg-emerald-container/60 text-on-emerald-container",
  error: "border-dark-error/40 bg-dark-error-container/80 text-dark-on-error-container",
};

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  tone?: Tone;
  actions?: React.ReactNode;
}

export default function PageHeader({
  eyebrow,
  title,
  description,
  tone = "primary",
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div
          className={`mb-2 inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 font-mono text-mono-sm ${TONE_CLASSES[tone]}`}
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
          {eyebrow}
        </div>
        <h1 className="font-headline text-headline-md text-dark-on-surface text-balance">{title}</h1>
        <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
          {description}
        </p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}
