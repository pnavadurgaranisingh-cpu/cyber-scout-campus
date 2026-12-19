import { createFileRoute, Link } from "@tanstack/react-router";
import { Construction } from "lucide-react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";

const TITLE = "Fake Scholarship Detector | CampusCyber";
const DESCRIPTION = "Check a scholarship message for fake fees, false eligibility claims and suspicious links.";

export const Route = createFileRoute("/scholarship-detector")({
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
      <PageHeader icon={<ModuleIcon module="scholarship" />} eyebrow="Security tool" title="Fake Scholarship Detector" description={DESCRIPTION} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <Construction className="size-8 text-primary" aria-hidden />
          <h2 className="text-lg font-semibold">This page is not finished yet</h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            The rules and sample data behind this page are ready, but its screen has not been built.
          </p>
          <Button asChild variant="secondary">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
