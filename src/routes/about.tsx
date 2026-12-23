import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Info, ScanSearch, ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";

const TITLE = "About Us | CampusCyber";
const DESCRIPTION = "CampusCyber helps college students detect scams, verify what they receive and learn safe habits.";

const PILLARS = [
  {
    icon: ScanSearch,
    title: "Detect",
    text: "Paste an internship or scholarship message and see the warning signs it contains, each one explained in plain words.",
  },
  {
    icon: ShieldCheck,
    title: "Verify",
    text: "Preview where a QR code leads and compare a college notice with a list of official notices before you act on it.",
  },
  {
    icon: BookOpen,
    title: "Learn",
    text: "CyberQuest turns common campus scams into short challenges, so spotting them becomes a habit.",
  },
];

const PRINCIPLES = [
  "Results are labelled as sample results, because they come from simple demo rules and not from a real security service.",
  "Anything the tools do not recognise is marked as unverified. Unknown does not mean fraudulent.",
  "A QR code link is always shown first and never opened automatically.",
  "The final step is always an official channel: your placement cell, the college office or the organisation's own website.",
];

export const Route = createFileRoute("/about")({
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
      <PageHeader icon={<Info />} eyebrow="About" title="About Us" description={DESCRIPTION} />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <section className="max-w-3xl">
          <h2 className="text-2xl font-bold">Why CampusCyber exists</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            College students receive internship offers, scholarship messages, QR codes and notices every week, often
            through chat groups where it is hard to tell what is genuine. CampusCyber is a student project that brings
            the checks worth doing into one simple place, and teaches the reasoning behind them.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Detect. Verify. Learn. Stay Protected.</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="card-lift rounded-2xl border border-border bg-card p-6 shadow-card">
                <span className="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                  <pillar.icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          <h2 className="text-2xl font-bold">How we keep the demo honest</h2>
          <ul className="mt-5 space-y-3">
            {PRINCIPLES.map((principle) => (
              <li key={principle} className="flex items-start gap-3 text-sm leading-relaxed">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <span className="text-foreground/90">{principle}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/features">Explore Security Tools</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/cyberquest">Play CyberQuest</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
