import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, LayoutGrid } from "lucide-react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { MODULES, type ModuleKey } from "@/lib/modules";

const TITLE = "Features | CampusCyber";
const DESCRIPTION = "All five CampusCyber modules in one place: four checking tools and the CyberQuest challenge.";

const HIGHLIGHTS: Record<ModuleKey, string[]> = {
  internship: [
    "Risk score from 0 to 100",
    "Flags registration fees and unrealistic salary promises",
    "Checks the company link and recruiter details",
  ],
  scholarship: [
    "Flags application and processing fees",
    "Spots guaranteed-award and fake eligibility claims",
    "Points you to official verification steps",
  ],
  qr: [
    "Reads the QR code from an image you upload",
    "Shows the destination domain before anything opens",
    "Never redirects you automatically",
  ],
  notice: [
    "Reads text from a notice image or PDF",
    "Compares the notice ID with sample official notices",
    "Explains why a notice could not be verified",
  ],
  quest: [
    "Six challenges with instant feedback",
    "XP points, levels and badges",
    "Leaderboard and progress tracking",
  ],
};

export const Route = createFileRoute("/features")({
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

function Page() {
  return (
    <>
      <PageHeader icon={<LayoutGrid />} eyebrow="Security tools" title="Features" description={DESCRIPTION} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          {MODULES.map((module) => (
            <Link
              key={module.id}
              to={module.to}
              className="group card-lift flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                  <ModuleIcon module={module.id} className="size-6" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{module.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{module.description}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2 text-sm">
                {HIGHLIGHTS[module.id].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span className="text-foreground/90">{point}</span>
                  </li>
                ))}
              </ul>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                {module.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-8 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm leading-relaxed text-foreground/90">
          <span className="font-semibold text-primary">Sample results. </span>
          Every tool here uses simple demo rules in your browser. Links and notices the tools do not recognise are
          marked as unverified, never automatically as fraud.
        </p>
      </div>
    </>
  );
}
