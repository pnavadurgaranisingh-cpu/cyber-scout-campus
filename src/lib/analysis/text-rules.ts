import type { Indicator } from "./risk";

export interface TextRule {
  id: string;
  label: string;
  description: string;
  weight: number;
  patterns: RegExp[];
}

const URL_PATTERN = /\b((?:https?:\/\/|www\.)[^\s<>"')]+|(?:[a-z0-9-]+\.)+(?:ly|gl|co|xyz|top|in|com|org|net|me|link|click)\/[^\s<>"')]+)/gi;

/** Pulls every link-looking string out of a pasted message. */
export function extractLinks(text: string): string[] {
  const found = text.match(URL_PATTERN) ?? [];
  const cleaned = found.map((raw) => raw.replace(/[.,;:!?]+$/, ""));
  return Array.from(new Set(cleaned)).slice(0, 8);
}

function snippet(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 24);
  const end = Math.min(text.length, index + length + 24);
  const body = text.slice(start, end).replace(/\s+/g, " ").trim();
  return `${start > 0 ? "…" : ""}${body}${end < text.length ? "…" : ""}`;
}

/** Runs keyword rules over free text and reports which ones matched, with evidence. */
export function runTextRules(text: string, rules: TextRule[]): Indicator[] {
  return rules.map((rule) => {
    const evidence: string[] = [];
    for (const pattern of rule.patterns) {
      const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
      const matcher = new RegExp(pattern.source, flags);
      let match = matcher.exec(text);
      while (match && evidence.length < 3) {
        const quote = snippet(text, match.index, match[0].length);
        if (!evidence.includes(quote)) evidence.push(quote);
        if (match[0].length === 0) matcher.lastIndex += 1;
        match = matcher.exec(text);
      }
    }
    return {
      id: rule.id,
      label: rule.label,
      description: rule.description,
      detected: evidence.length > 0,
      evidence,
      weight: rule.weight,
    };
  });
}
