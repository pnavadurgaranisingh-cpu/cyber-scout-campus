import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { Button } from "@/components/ui/button";
import { MODULES } from "@/lib/modules";

const TITLE = "CampusCyber – Smart Cybersecurity Platform for College Students";
const DESCRIPTION =
  "Detect. Verify. Learn. Stay Protected. Tools that help college students spot fake internships, scholarships, QR codes and notices.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
        <div className="absolute inset-0 bg-hero-glow" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-3xl animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              <ShieldCheck className="size-4" aria-hidden /> Detect. Verify. Learn. Stay Protected.
            </p>
            <h1 className="mt-6 text-4xl font-bold text-gradient sm:text-6xl">Stay Safe in the Digital Campus</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              CampusCyber helps college students check internship offers, scholarship messages, QR codes and college
              notices for warning signs, and builds safe habits through short challenges.
            </p>
            <Button asChild size="lg" className="mt-8 h-12 text-base shadow-glow">
              <Link to="/features">
                Explore Security Tools <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">Five ways CampusCyber protects you</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module) => (
            <Link
              key={module.id}
              to={module.to}
              className="group card-lift rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                <ModuleIcon module={module.id} className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{module.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{module.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                {module.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
