/** XP, levels and badges for CyberQuest. Pure functions so they are easy to test and port. */
export const XP_PER_CORRECT = 20;
export const PERFECT_BONUS = 50;

export interface QuestResult {
  best: number;
  total: number;
  attempts: number;
  lastScore: number;
  completedAt: number;
}

export type QuestProgress = Record<string, QuestResult>;

export interface Level {
  level: number;
  title: string;
  minXp: number;
}

export const LEVELS: Level[] = [
  { level: 1, title: "Cyber Rookie", minXp: 0 },
  { level: 2, title: "Aware Student", minXp: 100 },
  { level: 3, title: "Scam Spotter", minXp: 250 },
  { level: 4, title: "Campus Defender", minXp: 450 },
  { level: 5, title: "Cyber Guardian", minXp: 700 },
];

/** XP counts only the best attempt per challenge, so replaying cannot farm points. */
export function xpForResult(result: QuestResult): number {
  const base = result.best * XP_PER_CORRECT;
  return result.total > 0 && result.best === result.total ? base + PERFECT_BONUS : base;
}

export function totalXp(progress: QuestProgress): number {
  return Object.values(progress).reduce((sum, result) => sum + xpForResult(result), 0);
}

export interface LevelInfo {
  current: Level;
  next: Level | null;
  /** 0–100 progress towards the next level (100 at max level). */
  percent: number;
  xpToNext: number;
}

export function levelForXp(xp: number): LevelInfo {
  const first = LEVELS[0] as Level;
  let current = first;
  for (const level of LEVELS) {
    if (xp >= level.minXp) current = level;
  }
  const next = LEVELS.find((level) => level.level === current.level + 1) ?? null;
  if (!next) return { current, next: null, percent: 100, xpToNext: 0 };
  const span = next.minXp - current.minXp;
  return {
    current,
    next,
    percent: Math.round(((xp - current.minXp) / span) * 100),
    xpToNext: next.minXp - xp,
  };
}

export interface BadgeContext {
  quest: QuestProgress;
  challengeIds: string[];
  checks: number;
  suspicious: number;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: "footprints" | "briefcase" | "fish" | "graduation" | "qr" | "users" | "brain" | "star" | "crown" | "search" | "eye";
  earned: (context: BadgeContext) => boolean;
}

const passed = (context: BadgeContext, id: string) => {
  const result = context.quest[id];
  return !!result && result.total > 0 && result.best / result.total >= 0.8;
};

export const BADGES: BadgeDef[] = [
  { id: "first-steps", name: "First Steps", description: "Complete any CyberQuest challenge.", icon: "footprints", earned: (c) => Object.keys(c.quest).length > 0 },
  { id: "quiz-whiz", name: "Quiz Whiz", description: "Score 80% or more in the Cybersecurity Basics quiz.", icon: "brain", earned: (c) => passed(c, "basics") },
  { id: "offer-detective", name: "Offer Detective", description: "Score 80% or more in Identify the Fake Internship.", icon: "briefcase", earned: (c) => passed(c, "internship") },
  { id: "phish-hunter", name: "Phish Hunter", description: "Score 80% or more in Spot the Phishing Message.", icon: "fish", earned: (c) => passed(c, "phishing") },
  { id: "scholar-shield", name: "Scholar Shield", description: "Score 80% or more in Fake Scholarship Identification.", icon: "graduation", earned: (c) => passed(c, "scholarship") },
  { id: "qr-guardian", name: "QR Guardian", description: "Score 80% or more in QR Code Safety.", icon: "qr", earned: (c) => passed(c, "qr") },
  { id: "human-firewall", name: "Human Firewall", description: "Score 80% or more in Social Engineering.", icon: "users", earned: (c) => passed(c, "social") },
  { id: "perfectionist", name: "Perfectionist", description: "Get a perfect score in any challenge.", icon: "star", earned: (c) => Object.values(c.quest).some((r) => r.total > 0 && r.best === r.total) },
  { id: "quest-master", name: "Quest Master", description: "Complete every CyberQuest challenge.", icon: "crown", earned: (c) => c.challengeIds.length > 0 && c.challengeIds.every((id) => !!c.quest[id]) },
  { id: "investigator", name: "Investigator", description: "Run 5 checks with the security tools.", icon: "search", earned: (c) => c.checks >= 5 },
  { id: "sharp-eye", name: "Sharp Eye", description: "Identify 3 suspicious items with the security tools.", icon: "eye", earned: (c) => c.suspicious >= 3 },
];

export function earnedBadges(context: BadgeContext): BadgeDef[] {
  return BADGES.filter((badge) => badge.earned(context));
}
