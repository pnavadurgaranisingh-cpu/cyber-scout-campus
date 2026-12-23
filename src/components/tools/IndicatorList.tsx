import { AlertTriangle, CircleDashed } from "lucide-react";

import type { Indicator } from "@/lib/analysis/risk";
import { cn } from "@/lib/utils";

/** Every warning sign that was checked, with the ones found listed first. */
export function IndicatorList({ indicators }: { indicators: Indicator[] }) {
  const ordered = [...indicators].sort((a, b) => Number(b.detected) - Number(a.detected));
  return (
    <ul className="space-y-3">
      {ordered.map((indicator) => (
        <li
          key={indicator.id}
          className={cn(
            "rounded-xl border p-4 transition-colors",
            indicator.detected ? "border-warning/40 bg-warning/10" : "border-border bg-muted/40",
          )}
        >
          <div className="flex items-start gap-3">
            {indicator.detected ? (
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
            ) : (
              <CircleDashed className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h4 className="font-sans text-sm font-semibold tracking-normal">{indicator.label}</h4>
                <span
                  className={cn(
                    "text-xs font-medium",
                    indicator.detected ? "text-warning" : "text-muted-foreground",
                  )}
                >
                  {indicator.detected ? "Warning sign found" : "Not found"}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{indicator.description}</p>
              {indicator.detected && indicator.evidence.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5">
                  {[...new Set(indicator.evidence)].map((quote) => (
                    <li key={quote} className="rounded-md bg-background/60 px-2.5 py-1.5 text-xs text-foreground/85 break-words">
                      {quote}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
