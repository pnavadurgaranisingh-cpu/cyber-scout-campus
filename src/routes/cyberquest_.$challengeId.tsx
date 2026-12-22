import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";
import { useState } from "react";

import { QuestIcon } from "@/components/quest/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getChallenge, type Challenge } from "@/data/quests";
import { PERFECT_BONUS, XP_PER_CORRECT } from "@/lib/gamification";
import { recordQuestResult } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cyberquest_/$challengeId")({
  loader: ({ params }) => {
    const challenge = getChallenge(params.challengeId);
    if (!challenge) throw notFound();
    return { title: challenge.title, tagline: challenge.tagline };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} | CyberQuest` : "CyberQuest challenge | CampusCyber";
    const description = loaderData?.tagline ?? "A CyberQuest challenge on CampusCyber.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: Page,
  notFoundComponent: Missing,
  errorComponent: Failed,
});

function Missing() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Challenge not found</h1>
      <p className="mt-2 text-muted-foreground">This CyberQuest challenge does not exist.</p>
      <Button asChild className="mt-6">
        <Link to="/cyberquest">Back to CyberQuest</Link>
      </Button>
    </div>
  );
}

function Failed({ error }: ErrorComponentProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">This challenge could not be opened</h1>
      <p className="mt-2 text-muted-foreground">{error instanceof Error ? error.message : "Please try again."}</p>
      <Button asChild className="mt-6">
        <Link to="/cyberquest">Back to CyberQuest</Link>
      </Button>
    </div>
  );
}

function Page() {
  const { challengeId } = Route.useParams();
  const challenge = getChallenge(challengeId);
  const [attempt, setAttempt] = useState(0);
  if (!challenge) return <Missing />;
  return (
    <>
      <PageHeader
        icon={<QuestIcon name={challenge.icon} />}
        eyebrow={`CyberQuest · ${challenge.difficulty}`}
        title={challenge.title}
        description={challenge.tagline}
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Quiz key={`${challenge.id}-${attempt}`} challenge={challenge} onRetry={() => setAttempt((value) => value + 1)} />
      </div>
    </>
  );
}

function Quiz({ challenge, onRetry }: { challenge: Challenge; onRetry: () => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const total = challenge.questions.length;
  const question = challenge.questions[index];

  if (done) {
    const perfect = score === total;
    const xp = score * XP_PER_CORRECT + (perfect ? PERFECT_BONUS : 0);
    return (
      <div className="animate-pop rounded-2xl border border-primary/40 bg-card p-8 text-center shadow-card">
        <Trophy className="mx-auto size-12 text-primary" aria-hidden />
        <h2 className="mt-4 text-2xl font-bold">Challenge complete</h2>
        <p className="mt-2 font-display text-4xl font-bold tabular-nums text-primary" data-testid="quiz-score">
          {score}/{total}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          This attempt is worth {xp} XP{perfect ? ` (includes a ${PERFECT_BONUS} XP perfect-score bonus)` : ""}. Only your best
          attempt counts.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={onRetry}>
            <RotateCcw /> Try again
          </Button>
          <Button asChild>
            <Link to="/cyberquest">
              Back to CyberQuest <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!question) return null;
  const answered = picked !== null;
  const correct = picked === question.answer;

  const choose = (option: number) => {
    if (answered) return;
    setPicked(option);
    if (option === question.answer) setScore((value) => value + 1);
  };

  const next = () => {
    if (index + 1 >= total) {
      recordQuestResult({ challengeId: challenge.id, title: challenge.title, score, total });
      setDone(true);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link to="/cyberquest" className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden /> All challenges
          </Link>
          <span className="text-muted-foreground">
            Question {index + 1} of {total} · Score {score}
          </span>
        </div>
        <Progress value={((index + (answered ? 1 : 0)) / total) * 100} className="mt-3" aria-label="Challenge progress" />
      </div>

      <div key={question.id} className="animate-fade-up rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
        {question.scenario ? (
          <p className="mb-5 rounded-xl border border-border bg-muted/50 p-4 text-sm leading-relaxed whitespace-pre-line">
            {question.scenario}
          </p>
        ) : null}
        <h2 className="font-sans text-lg font-semibold tracking-normal">{question.prompt}</h2>
        <div className="mt-5 grid gap-3">
          {question.options.map((option, optionIndex) => {
            const isAnswer = optionIndex === question.answer;
            const isPicked = optionIndex === picked;
            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                onClick={() => choose(optionIndex)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                  !answered && "cursor-pointer border-border bg-muted/30 hover:border-primary/60 hover:bg-primary/10",
                  answered && isAnswer && "border-success/60 bg-success/10",
                  answered && isPicked && !isAnswer && "border-destructive/60 bg-destructive/10",
                  answered && !isAnswer && !isPicked && "border-border opacity-60",
                )}
              >
                <span>{option}</span>
                {answered && isAnswer ? <CheckCircle2 className="size-5 shrink-0 text-success" aria-label="Correct answer" /> : null}
                {answered && isPicked && !isAnswer ? <XCircle className="size-5 shrink-0 text-destructive" aria-label="Your answer" /> : null}
              </button>
            );
          })}
        </div>

        {answered ? (
          <div
            role="status"
            className={cn(
              "mt-5 animate-pop rounded-xl border p-4 text-sm leading-relaxed",
              correct ? "border-success/40 bg-success/10" : "border-warning/40 bg-warning/10",
            )}
          >
            <p className={cn("font-semibold", correct ? "text-success" : "text-warning")} data-testid="quiz-feedback">
              {correct ? `Correct! +${XP_PER_CORRECT} XP` : "Not quite."}
            </p>
            <p className="mt-1 text-foreground/90">{question.explanation}</p>
          </div>
        ) : null}

        <div className="mt-6 flex justify-end">
          <Button onClick={next} disabled={!answered}>
            {index + 1 >= total ? "Finish challenge" : "Next question"} <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
