import type { RiskLevel } from "@/lib/analysis/risk";

export const RISK_TEXT: Record<RiskLevel, string> = {
  low: "text-success",
  medium: "text-warning",
  high: "text-destructive",
};

export const RISK_SOFT: Record<RiskLevel, string> = {
  low: "border-success/40 bg-success/10 text-success",
  medium: "border-warning/40 bg-warning/10 text-warning",
  high: "border-destructive/40 bg-destructive/10 text-destructive",
};
