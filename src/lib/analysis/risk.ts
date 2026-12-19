/** Shared risk vocabulary for every CampusCyber module. */
export type RiskLevel = "low" | "medium" | "high";

export const RISK_LABEL: Record<RiskLevel, string> = {
  low: "Low Risk",
  medium: "Medium Risk",
  high: "High Risk",
};

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** 0–34 low, 35–64 medium, 65–100 high. */
export function riskLevel(score: number): RiskLevel {
  if (score >= 65) return "high";
  if (score >= 35) return "medium";
  return "low";
}

export interface Indicator {
  id: string;
  label: string;
  description: string;
  detected: boolean;
  /** Short quotes from the student's input that triggered the indicator. */
  evidence: string[];
  weight: number;
}
