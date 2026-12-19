import { RISK_LABEL, type RiskLevel } from "@/lib/analysis/risk";
import { cn } from "@/lib/utils";

import { RISK_SOFT, RISK_TEXT } from "./risk-styles";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular 0–100 risk score with its Low / Medium / High label. */
export function RiskGauge({ score, level, label }: { score: number; level: RiskLevel; label?: string }) {
  const offset = CIRCUMFERENCE * (1 - score / 100);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-36" role="img" aria-label={`Sample risk score ${score} out of 100`}>
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="10" className="stroke-muted" />
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            stroke="currentColor"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            className={cn("transition-[stroke-dashoffset] duration-1000 ease-out", RISK_TEXT[level])}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className={cn("font-display text-4xl font-bold tabular-nums", RISK_TEXT[level])} data-testid="risk-score">
              {score}
            </div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">out of 100</div>
          </div>
        </div>
      </div>
      <span
        className={cn("rounded-full border px-3.5 py-1 text-sm font-semibold", RISK_SOFT[level])}
        data-testid="risk-level"
      >
        {label ?? RISK_LABEL[level]}
      </span>
    </div>
  );
}
