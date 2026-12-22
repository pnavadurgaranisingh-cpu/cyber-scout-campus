import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Award, CheckCircle2, Lock, Sparkles, Target, Trophy } from "lucide-react";

import { QuestIcon } from "@/components/quest/icons";
import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { Progress } from "@/components/ui/progress";
import { SAMPLE_LEADERBOARD } from "@/data/leaderboard";
import { CHALLENGES } from "@/data/quests";
import { BADGES, levelForXp, totalXp, xpForResult } from "@/lib/gamification";
import { useCurrentUser, useProgress } from "@/lib/store";
import { cn } from "@/lib/utils";

const TITLE = "CyberQuest | CampusCyber";
const DESCRIPTION = "Short challenges with XP, levels, badges and a leaderboard.";

export const Route = createFileRoute("/cyberquest")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground [&_svg]:size-4 [&_svg]:text-primary">
        {icon} {label}
      </div>
      <p className="mt-2 font-display text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function Page() {
  const user = useCurrentUser();
  const progress = useProgress();
  const xp = totalXp(progress.quest);
  const level = levelForXp(xp);
  const challengeIds = CHALLENGES.map((challenge) => challenge.id);
  const completed = challengeIds.filter((id) => progress.quest[id]).length;
  const context = { quest: progress.quest, challengeIds, checks: progress.checks, suspicious: progress.suspicious };
  const earned = BADGES.filter((badge) => badge.earned(context)).length;
  const correct = Object.values(progress.quest).reduce((sum, result) => sum + result.best, 0);
  const totalQuestions = CHALLENGES.reduce((sum, challenge) => sum + challenge.questions.length, 0);
  const learning = Math.round((completed / CHALLENGES.length) * 100);

  const board = [
    ...SAMPLE_LEADERBOARD.map((entry) => ({ ...entry, you: false })),
    { name: user?.name ?? "You (guest)", department: "Your score on this device", xp, you: true },
  ].sort((a, b) => b.xp - a.xp);

  return (
    <>
      <PageHeader icon={<ModuleIcon module="quest" />} eyebrow="Learn by playing" title="CyberQuest" description={DESCRIPTION} />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <section aria-label="Your progress" className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={<Sparkles aria-hidden />} label="XP points" value={`${xp} XP`} />
            <Stat icon={<Trophy aria-hidden />} label="Level" value={`${level.current.level} · ${level.current.title}`} />
            <Stat icon={<Target aria-hidden />} label="Score" value={`${correct}/${totalQuestions} correct`} />
            <Stat icon={<Award aria-hidden />} label="Badges" value={`${earned}/${BADGES.length}`} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold">Learning progress</span>
                <span className="text-muted-foreground" data-testid="learning-progress">
                  {completed} of {CHALLENGES.length} challenges
                </span>
              </div>
              <Progress value={learning} className="mt-3 h-3" aria-label="Learning progress" />
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold">Level progress</span>
                <span className="text-muted-foreground">
                  {level.next ? `${level.xpToNext} XP to ${level.next.title}` : "Highest level reached"}
                </span>
              </div>
              <Progress value={level.percent} className="mt-3 h-3" aria-label="Level progress" />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Challenges</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CHALLENGES.map((challenge) => {
              const result = progress.quest[challenge.id];
              return (
                <Link
                  key={challenge.id}
                  to="/cyberquest/$challengeId"
                  params={{ challengeId: challenge.id }}
                  className="group card-lift flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                      <QuestIcon name={challenge.icon} className="size-6" />
                    </span>
                    <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
                      {challenge.difficulty}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{challenge.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{challenge.tagline}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                    {result ? (
                      <span className="inline-flex items-center gap-1.5 text-success">
                        <CheckCircle2 className="size-4" aria-hidden /> Best {result.best}/{result.total} · {xpForResult(result)} XP
                      </span>
                    ) : (
                      <span className="text-muted-foreground">{challenge.questions.length} questions</span>
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-primary">
                      {result ? "Play again" : "Start"}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <section>
            <h2 className="text-2xl font-bold">Badges</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {BADGES.map((badge) => {
                const has = badge.earned(context);
                return (
                  <li
                    key={badge.id}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-4",
                      has ? "border-primary/40 bg-primary/10" : "border-border bg-muted/30 opacity-70",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-full",
                        has ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {has ? <QuestIcon name={badge.icon} className="size-5" /> : <Lock className="size-4" aria-hidden />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {badge.name} <span className="sr-only">{has ? "(earned)" : "(locked)"}</span>
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{badge.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold">Leaderboard</h2>
            <p className="mt-1 text-xs text-muted-foreground">Sample student names for the demo. Only your row is real.</p>
            <ol className="mt-5 space-y-2">
              {board.map((entry, index) => (
                <li
                  key={entry.name}
                  className={cn(
                    "grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-4 py-3",
                    entry.you ? "border-primary/50 bg-primary/10" : "border-border bg-card",
                  )}
                >
                  <span className="font-display text-lg font-bold tabular-nums text-muted-foreground">{index + 1}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{entry.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{entry.department}</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-primary">{entry.xp} XP</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
