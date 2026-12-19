import { createFileRoute, Link } from "@tanstack/react-router";
import { Construction } from "lucide-react";

import { ModuleIcon } from "@/components/site/ModuleIcon";
import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";

const TITLE = "Fake Internship & Placement Detector | CampusCyber";
const DESCRIPTION = "Paste an offer and see warning signs such as fees, odd links and unrealistic pay.";

export const Route = createFileRoute("/internship-detector")({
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
      <PageHeader icon={<ModuleIcon module="internship" />} eyebrow="Security tool" title="Fake Internship & Placement Detector" description={DESCRIPTION} />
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
