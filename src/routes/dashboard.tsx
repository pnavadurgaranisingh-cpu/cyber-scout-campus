import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, History, ScanSearch, ShieldAlert, Sparkles, Trophy } from "lucide-react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { levelForXp, totalXp } from "@/lib/gamification";
import { MODULES } from "@/lib/modules";
import { resetProgress, useCurrentUser, useProgress } from "@/lib/store";
import { cn } from "@/lib/utils";

const TITLE = "Student Dashboard | CampusCyber";
const DESCRIPTION = "Security checks, suspicious items found, XP and recent activity.";

export const Route = createFileRoute("/dashboard")({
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

function Stat({ icon, label, value, testId }: { icon: React.ReactNode; label: string; value: string; testId: string }) {
  return (
    <div className="card-lift rounded-2xl border border-border bg-card p-5 shadow-card">
      <span className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary [&_svg]:size-5">{icon}</span>
      <p className="mt-4 font-display text-3xl font-bold tabular-nums" data-testid={testId}>
        {value}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

const when = (at: number) =>
  new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Page() {
  const user = useCurrentUser();
  const progress = useProgress();
  const xp = totalXp(progress.quest);
  const level = levelForXp(xp);
  const firstName = user?.name.split(" ")[0];

  return (
    <>
      <PageHeader
        eyebrow="Your progress"
        title={firstName ? `Welcome back, ${firstName}` : "Welcome, student"}
        description={
          user
            ? "Here is what you have checked and learned so far."
            : "You are browsing as a guest. Your progress is saved on this device; log in to keep it under your name."
        }
      >
        {user ? null : (
          <Button asChild className="mt-5" size="sm">
            <Link to="/login">Log in or sign up</Link>
          </Button>
        )}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <section aria-label="Summary" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={<ScanSearch aria-hidden />} label="Security checks performed" value={String(progress.checks)} testId="stat-checks" />
            <Stat icon={<ShieldAlert aria-hidden />} label="Suspicious items identified" value={String(progress.suspicious)} testId="stat-suspicious" />
            <Stat icon={<Sparkles aria-hidden />} label="CyberQuest XP points" value={String(xp)} testId="stat-xp" />
            <Stat icon={<Trophy aria-hidden />} label={level.current.title} value={`Level ${level.current.level}`} testId="stat-level" />
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold">Progress to the next level</span>
              <span className="text-muted-foreground">
                {level.next ? `${level.xpToNext} XP to ${level.next.title}` : "Highest level reached"}
              </span>
            </div>
            <Progress value={level.percent} className="mt-3 h-3" aria-label="Level progress" />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Quick access</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MODULES.map((module) => (
              <Link
                key={module.id}
                to={module.to}
                className="group card-lift flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                  <ModuleIcon module={module.id} className="size-5" />
                </span>
                <span className="text-sm font-semibold">{module.short}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Open <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Recent activity</h2>
            {progress.activity.length > 0 ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm">
                    Reset progress
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset your progress?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This clears your checks, XP, badges and activity on this device. It cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => resetProgress()}>Reset</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
          </div>
          {progress.activity.length === 0 ? (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
              <History className="size-8 text-muted-foreground" aria-hidden />
              <p className="text-sm text-muted-foreground">Nothing yet. Run a check or play a challenge to see it here.</p>
              <Button asChild variant="secondary" size="sm">
                <Link to="/features">Explore security tools</Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-6 space-y-2" data-testid="activity-list">
              {progress.activity.slice(0, 10).map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-primary/15 text-primary">
                    <ModuleIcon module={item.module} className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">{when(item.at)}</span>
                  </span>
                  <span
                    className={cn(
                      "col-span-2 w-fit rounded-full border px-2.5 py-0.5 text-xs font-semibold sm:col-span-1",
                      item.suspicious ? "border-warning/40 bg-warning/10 text-warning" : "border-border bg-muted text-foreground",
                    )}
                  >
                    {item.outcome}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
